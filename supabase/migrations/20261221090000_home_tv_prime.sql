-- Phase 8c fix (v0.15.1): Prime Video joins the apps Gedara can open on the TV, and Settings, Exit
-- (Android's ESCAPE key) and Channel up / down join the keys (Didula's choice). Only rpc_home_command
-- changes (replaces migration 118's):
--   keys: DPAD_UP | DPAD_DOWN | DPAD_LEFT | DPAD_RIGHT | DPAD_CENTER | BACK | HOME | SETTINGS | ESCAPE |
--         CHANNEL_UP | CHANNEL_DOWN
--   apps: youtube | netflix | apple_tv | prime_video | dialog_play.
-- The bridge (gedara-home 0.3.1) opens each by its link (https://www.youtube.com …), because the Xiaomi
-- TV ignores a bare package name: Home Assistant accepted those and nothing opened.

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
    if coalesce(v_a ->> 'key', '') not in ('DPAD_UP', 'DPAD_DOWN', 'DPAD_LEFT', 'DPAD_RIGHT', 'DPAD_CENTER', 'BACK', 'HOME', 'SETTINGS', 'ESCAPE', 'CHANNEL_UP', 'CHANNEL_DOWN') then
      raise exception 'not a TV key Gedara can press' using errcode = '23514';
    end if;
    v_out := jsonb_build_object('key', v_a ->> 'key');
  elsif p_action = 'open_app' and v_e.kind = 'tv' then
    if coalesce(v_a ->> 'app', '') not in ('youtube', 'netflix', 'apple_tv', 'prime_video', 'dialog_play') then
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

update public.app_meta set value = '119' where key = 'schema_version';
