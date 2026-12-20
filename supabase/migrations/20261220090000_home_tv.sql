-- Phase 8c: the TV on the House page (docs/home-assistant/protocol.md, "Phase 8c").
--
-- A Google TV in Home Assistant through the Android TV Remote integration comes to Gedara as one
-- entity, kind 'tv' (domain media_player; the bridge reports it only when HA's platform is
-- androidtv_remote). The bridge keeps the matching remote.* entity to itself: Gedara never
-- addresses it. Commands are a fixed list, checked here and again on the Pi:
--   turn_on, turn_off, play_pause, volume_up, volume_down, volume_mute,
--   key { key: DPAD_UP | DPAD_DOWN | DPAD_LEFT | DPAD_RIGHT | DPAD_CENTER | BACK | HOME },
--   open_app { app: youtube | netflix | apple_tv | dialog_play }.
-- Remote presses queue in order (only on/off, temperature and mode replace a waiting command),
-- so the household limit goes from 60 to 120 commands a minute. A new TV is shown but not
-- controllable until the owner picks Control (like switches); its on/off can be logged, never alerts.
-- State attrs kept: app_name (≤ 40), is_volume_muted (boolean), volume_level (0–1).

-- ── home_entity / home_event / home_command: the new kind and actions ─────────
alter table public.home_entity drop constraint home_entity_domain_check;
alter table public.home_entity drop constraint home_entity_kind_check;
alter table public.home_entity drop constraint home_entity_kind_domain_check;
alter table public.home_entity drop constraint home_entity_check2;
alter table public.home_entity add constraint home_entity_domain_check
  check (domain in ('binary_sensor', 'light', 'switch', 'climate', 'sensor', 'media_player'));
alter table public.home_entity add constraint home_entity_kind_check
  check (kind in ('door', 'window', 'light', 'switch', 'climate', 'presence', 'binary', 'sensor', 'tv'));
alter table public.home_entity add constraint home_entity_kind_domain_check check (
  case domain
    when 'binary_sensor' then kind in ('door', 'window', 'presence', 'binary')
    when 'sensor' then kind = 'sensor'
    when 'media_player' then kind = 'tv'
    else kind = domain
  end);
alter table public.home_entity add constraint home_entity_controllable_check
  check (not controllable or (kind in ('light', 'switch', 'climate', 'tv') and shown));

alter table public.home_event drop constraint home_event_kind_check;
alter table public.home_event add constraint home_event_kind_check
  check (kind in ('door', 'window', 'light', 'switch', 'climate', 'presence', 'binary', 'sensor', 'tv'));

alter table public.home_command drop constraint home_command_action_check;
alter table public.home_command add constraint home_command_action_check
  check (action in ('turn_on', 'turn_off', 'set_temperature', 'set_hvac_mode',
                    'play_pause', 'volume_up', 'volume_down', 'volume_mute', 'key', 'open_app'));
-- Presses run in the order they were made (rpc_home_pending sorts by created_at): the real time,
-- not the transaction's start, so two commands are never tied.
alter table public.home_command alter column created_at set default clock_timestamp();

-- ── The TV attributes Gedara shows, with their types checked ──────────────────
create function private.home_tv_attrs(p jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(k, v), '{}'::jsonb)
    from jsonb_each(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) as e (k, v)
   where case
           when k = 'app_name' then case when jsonb_typeof(v) = 'string' then length(v #>> '{}') between 1 and 40 else false end
           when k = 'is_volume_muted' then jsonb_typeof(v) = 'boolean'
           when k = 'volume_level' then
             case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric between 0 and 1 else false end
           else false
         end
$$;
revoke execute on function private.home_tv_attrs(jsonb) from public, anon, authenticated;

-- ── The bridge's conversation (replaces migration 96's; changes marked "8c") ──
create or replace function public.rpc_home_sync(p_token_hash text, p jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dev    public.device%rowtype := private.home_device_by_token(p_token_hash, true);
  v_tz     text;
  v_e      jsonb;
  v_ids    text[];
  v_alerts jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(p) <> 'object'
     or jsonb_array_length(coalesce(p -> 'catalog', '[]')) > 400 or jsonb_array_length(coalesce(p -> 'states', '[]')) > 400
     or jsonb_array_length(coalesce(p -> 'events', '[]')) > 400 or jsonb_array_length(coalesce(p -> 'done', '[]')) > 50 then
    raise exception 'too many items in one sync' using errcode = '23514';
  end if;
  select h.timezone into v_tz from public.household h where h.id = v_dev.household_id;

  update public.device d set
    last_seen_at = now(),
    fw_version = left(p ->> 'agent', 32),
    status = coalesce(p -> 'status', '{}'::jsonb) || jsonb_build_object('up', (p ->> 'up')::bigint)
   where d.id = v_dev.id;

  for v_e in select value from jsonb_array_elements(coalesce(p -> 'done', '[]')) loop
    update public.home_command c set
      status = case when (v_e ->> 'ok')::boolean then 'done' else 'failed' end,
      error = left(v_e ->> 'error', 200), done_at = now()
     where c.id = (v_e ->> 'id')::uuid and c.device_id = v_dev.id and c.status = 'sent';
  end loop;

  -- New entities get the defaults: doors, windows, lights, the AC, the TV and the sensors shown;
  -- the AC controllable; switches hidden until picked; the TV waits for the owner's Control (8c);
  -- doors, windows, presence and sensors logged; doors and windows alert. The owner's choices are kept.
  if p ? 'catalog' then
    for v_e in select value from jsonb_array_elements(p -> 'catalog') loop
      insert into public.home_entity as h (household_id, device_id, entity_id, domain, kind, ha_name, area, device_class,
                                           platform, unit, shown, controllable, logged, alert)
      values (v_dev.household_id, v_dev.id, v_e ->> 'entity_id', v_e ->> 'domain', v_e ->> 'kind',
              left(btrim(v_e ->> 'name'), 100), nullif(left(btrim(coalesce(v_e ->> 'area', '')), 60), ''),
              left(v_e ->> 'device_class', 30), left(v_e ->> 'platform', 40), left(v_e ->> 'unit', 12),
              (v_e ->> 'kind') <> 'switch', (v_e ->> 'kind') = 'climate',
              (v_e ->> 'kind') in ('door', 'window', 'presence', 'binary', 'sensor'), (v_e ->> 'kind') in ('door', 'window'))
      on conflict (device_id, entity_id) do update set
        domain = excluded.domain, kind = excluded.kind, ha_name = excluded.ha_name, area = excluded.area,
        device_class = excluded.device_class, platform = excluded.platform, unit = excluded.unit,
        controllable = h.controllable and excluded.kind in ('light', 'switch', 'climate', 'tv'),  -- 8c
        alert = h.alert and excluded.kind in ('door', 'window', 'presence'),
        updated_at = now();
    end loop;
    if (p ->> 'catalog_full')::boolean then
      select coalesce(array_agg(value ->> 'entity_id'), '{}') into v_ids from jsonb_array_elements(p -> 'catalog');
      delete from public.home_entity h where h.device_id = v_dev.id and not (h.entity_id = any (v_ids));
    end if;
  end if;

  for v_e in select value from jsonb_array_elements(coalesce(p -> 'states', '[]')) loop
    update public.home_entity h set
      state = left(v_e ->> 'state', 30),
      attrs = case h.kind when 'climate' then private.home_attrs(v_e -> 'attrs')
                          when 'tv' then private.home_tv_attrs(v_e -> 'attrs')  -- 8c
                          else '{}'::jsonb end,
      changed_at = least(coalesce((v_e ->> 'changed_at')::timestamptz, now()), now()),
      updated_at = now()
     where h.device_id = v_dev.id and h.entity_id = v_e ->> 'entity_id';
  end loop;

  -- The log: changes of logged entities (from the last 2 days; each once), then the alerts for
  -- fresh openings / people detected, by each person's choice, at most one per opening (2 min)
  -- and one per presence sensor every 10 minutes.
  if p ? 'events' then
    with ev as (
      select e.value ->> 'entity_id' as entity_id, left(e.value ->> 'state', 30) as state,
             least((e.value ->> 'at')::timestamptz, now()) as at
        from jsonb_array_elements(p -> 'events') e
    ), ins as (
      insert into public.home_event as x (household_id, device_id, entity, entity_id, name, area, kind, state, value, unit, at)
      select v_dev.household_id, v_dev.id, h.id, h.entity_id, coalesce(h.label, h.ha_name), h.area, h.kind, ev.state,
             case when h.kind = 'sensor' and ev.state ~ '^-?[0-9]{1,9}(\.[0-9]+)?$' then round(ev.state::numeric, 4) end,
             h.unit, ev.at
        from ev join public.home_entity h on h.device_id = v_dev.id and h.entity_id = ev.entity_id and h.logged
       where ev.at > now() - interval '2 days'
      on conflict (device_id, entity_id, at) do nothing
      returning x.id, x.entity, x.name, x.area, x.kind, x.state, x.at
    ), fresh as (
      select i.* from ins i join public.home_entity h on h.id = i.entity
       where h.alert and i.state = 'on' and i.at > now() - interval '10 minutes'
    ), who as (
      select f.*, a.user_id
        from fresh f join public.home_alert_pref a on a.household_id = v_dev.household_id
       where (case when f.kind = 'presence' then a.presence else a.doors end) = 'always'
          or ((case when f.kind = 'presence' then a.presence else a.doors end) = 'night'
              and private.home_is_night(f.at, v_tz, a.night_from, a.night_to))
    ), due as (
      select distinct on (w.user_id, w.entity) w.*
        from who w
       where not exists (select 1 from public.home_alert_sent s
                          where s.user_id = w.user_id and s.entity = w.entity
                            and s.created_at > now() - case when w.kind = 'presence' then interval '10 minutes' else interval '2 minutes' end)
       order by w.user_id, w.entity, w.at
    ), sent as (
      insert into public.home_alert_sent (household_id, user_id, entity, event_id, title, body, devices)
      select v_dev.household_id, d.user_id, d.entity, d.id,
             left(case d.kind when 'door' then '🚪 ' || d.name || ' opened'
                              when 'window' then '🪟 ' || d.name || ' opened'
                              else '🚶 Someone in ' || coalesce(d.area, d.name) end, 120),
             left(concat_ws(' · ', d.area, to_char(d.at at time zone coalesce(v_tz, 'Asia/Colombo'), 'HH24:MI')), 200),
             (select count(*) from public.push_subscription s where s.user_id = d.user_id and s.household_id = v_dev.household_id and s.enabled)
        from due d
      returning user_id, entity, title, body
    )
    select coalesce(jsonb_agg(jsonb_build_object(
             'subscription_id', s.id, 'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth,
             'title', x.title, 'body', x.body, 'tag', 'gedara-house-' || x.entity, 'url', '/house')), '[]'::jsonb)
      into v_alerts
      from sent x join public.push_subscription s on s.user_id = x.user_id and s.household_id = v_dev.household_id and s.enabled;
  end if;

  return jsonb_build_object(
    'device_id', v_dev.id,
    'name', v_dev.name,
    'commands', public.rpc_home_pending(p_token_hash) -> 'commands',
    'need_catalog', not exists (select 1 from public.home_entity h where h.device_id = v_dev.id),
    'alerts', v_alerts);
end;
$$;

-- ── The owner's chooser: the TV can be controlled too (replaces migration 96's) ──
create or replace function public.rpc_home_entity_set(p_id uuid, p jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_e      public.home_entity%rowtype;
  v_shown  boolean;
  v_ctl    boolean;
  v_label  text;
  v_logged boolean;
  v_alert  boolean;
begin
  select * into v_e from public.home_entity h where h.id = p_id for update;
  if not found or not private.is_owner(v_e.household_id) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if jsonb_typeof(p) <> 'object'
     or (select count(*) from jsonb_object_keys(p) k where k not in ('shown', 'controllable', 'label', 'logged', 'alert')) > 0
     or (p ? 'shown' and jsonb_typeof(p -> 'shown') <> 'boolean')
     or (p ? 'controllable' and jsonb_typeof(p -> 'controllable') <> 'boolean')
     or (p ? 'logged' and jsonb_typeof(p -> 'logged') <> 'boolean')
     or (p ? 'alert' and jsonb_typeof(p -> 'alert') <> 'boolean')
     or (p ? 'label' and jsonb_typeof(p -> 'label') not in ('string', 'null')) then
    raise exception 'invalid change' using errcode = '23514';
  end if;
  v_shown := coalesce((p ->> 'shown')::boolean, v_e.shown);
  v_ctl := coalesce((p ->> 'controllable')::boolean, v_e.controllable);
  v_logged := coalesce((p ->> 'logged')::boolean, v_e.logged);
  v_alert := coalesce((p ->> 'alert')::boolean, v_e.alert);
  v_label := case when p ? 'label' then nullif(btrim(coalesce(p ->> 'label', '')), '') else v_e.label end;
  if v_ctl and v_e.kind not in ('light', 'switch', 'climate', 'tv') then
    raise exception 'only lights, switches, the AC and the TV can be controlled' using errcode = '23514';
  end if;
  if v_alert and v_e.kind not in ('door', 'window', 'presence') then
    raise exception 'only doors, windows and people detected can alert' using errcode = '23514';
  end if;
  if p ? 'controllable' and v_ctl then v_shown := true; end if;
  if not v_shown then v_ctl := false; end if;
  if v_label is not null and length(v_label) > 40 then
    raise exception 'name must be 1–40 characters' using errcode = '23514';
  end if;
  update public.home_entity h set shown = v_shown, controllable = v_ctl, label = v_label, logged = v_logged,
         alert = v_alert, updated_at = now()
   where h.id = p_id
  returning * into v_e;
  return jsonb_build_object('id', v_e.id, 'shown', v_e.shown, 'controllable', v_e.controllable, 'label', v_e.label,
                            'logged', v_e.logged, 'alert', v_e.alert);
end;
$$;

-- ── A command from Gedara (replaces migration 76's) ───────────────────────────
-- Lights, switches, the AC: turn_on / turn_off; the AC also set_temperature { temperature } and
-- set_hvac_mode { hvac_mode }. The TV (8c): turn_on / turn_off, play_pause, volume_up, volume_down,
-- volume_mute, key { key }, open_app { app } from the fixed lists. At most 120 a minute per household
-- (GDRTE). A second on/off, temperature or mode for the same thing before the bridge picked the first
-- replaces it; TV presses queue in order.
create or replace function public.rpc_home_command(p_entity uuid, p_action text, p_args jsonb default '{}')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_e    public.home_entity%rowtype;
  v_dev  public.device%rowtype;
  v_a    jsonb := coalesce(p_args, '{}'::jsonb);
  v_out  jsonb := '{}'::jsonb;
  v_t    numeric;
  v_lo   numeric;
  v_hi   numeric;
  v_mode text;
  v_id   uuid;
begin
  select * into v_e from public.home_entity h where h.id = p_entity;
  if not found or not private.can_write(v_e.household_id) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  select * into v_dev from public.device d where d.id = v_e.device_id;
  if v_dev.revoked_at is not null or v_dev.kind <> 'home' then
    raise exception 'the Home Assistant bridge was removed' using errcode = '23514';
  end if;
  if not v_e.controllable then
    raise exception 'not controllable from Gedara' using errcode = '42501';
  end if;
  if v_e.state is null or v_e.state in ('unavailable', 'unknown') then
    raise exception 'Home Assistant says it is unavailable' using errcode = '23514';
  end if;
  if jsonb_typeof(v_a) <> 'object' then
    raise exception 'args must be an object' using errcode = '23514';
  end if;
  if (select count(*) from public.home_command c
       where c.household_id = v_e.household_id and c.created_at > now() - interval '1 minute') >= 120 then
    raise exception 'too many commands, wait a minute' using errcode = 'GDRTE';
  end if;

  if p_action in ('turn_on', 'turn_off') then
    null;
  elsif p_action = 'set_temperature' and v_e.kind = 'climate' then
    if jsonb_typeof(v_a -> 'temperature') <> 'number' then
      raise exception 'temperature must be a number' using errcode = '23514';
    end if;
    v_t := (v_a ->> 'temperature')::numeric;
    v_lo := coalesce((v_e.attrs ->> 'min_temp')::numeric, 16);
    v_hi := coalesce((v_e.attrs ->> 'max_temp')::numeric, 32);
    if v_t < v_lo or v_t > v_hi or v_t * 2 <> trunc(v_t * 2) then
      raise exception 'temperature must be % to % in half degrees', v_lo, v_hi using errcode = '23514';
    end if;
    v_out := jsonb_build_object('temperature', v_t);
  elsif p_action = 'set_hvac_mode' and v_e.kind = 'climate' then
    v_mode := v_a ->> 'hvac_mode';
    if v_mode is null or not (case when v_e.attrs ? 'hvac_modes' then (v_e.attrs -> 'hvac_modes') ? v_mode
                                   else v_mode in ('off', 'cool', 'heat', 'dry', 'fan_only', 'auto', 'heat_cool') end) then
      raise exception 'this AC has no mode %', coalesce(v_mode, '(none)') using errcode = '23514';
    end if;
    v_out := jsonb_build_object('hvac_mode', v_mode);
  elsif p_action in ('play_pause', 'volume_up', 'volume_down', 'volume_mute') and v_e.kind = 'tv' then
    null;
  elsif p_action = 'key' and v_e.kind = 'tv' then
    if coalesce(v_a ->> 'key', '') not in ('DPAD_UP', 'DPAD_DOWN', 'DPAD_LEFT', 'DPAD_RIGHT', 'DPAD_CENTER', 'BACK', 'HOME') then
      raise exception 'not a TV key Gedara can press' using errcode = '23514';
    end if;
    v_out := jsonb_build_object('key', v_a ->> 'key');
  elsif p_action = 'open_app' and v_e.kind = 'tv' then
    if coalesce(v_a ->> 'app', '') not in ('youtube', 'netflix', 'apple_tv', 'dialog_play') then
      raise exception 'not an app Gedara can open' using errcode = '23514';
    end if;
    v_out := jsonb_build_object('app', v_a ->> 'app');
  else
    raise exception 'unknown command' using errcode = '23514';
  end if;

  if p_action in ('turn_on', 'turn_off', 'set_temperature', 'set_hvac_mode') then
    update public.home_command c set status = 'expired'
     where c.entity = v_e.id and c.status = 'queued'
       and (c.action = p_action or (p_action in ('turn_on', 'turn_off') and c.action in ('turn_on', 'turn_off')));
  end if;
  insert into public.home_command (household_id, device_id, entity, entity_id, action, args)
  values (v_e.household_id, v_e.device_id, v_e.id, v_e.entity_id, p_action, v_out)
  returning id into v_id;
  return v_id;
end;
$$;

update public.app_meta set value = '118' where key = 'schema_version';
