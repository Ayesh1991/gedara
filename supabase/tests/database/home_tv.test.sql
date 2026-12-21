-- Phase 8c: the TV. A media_player of kind 'tv' arrives shown but not controllable; only its three
-- attrs are kept (typed); the owner makes it controllable; owner and member press the fixed keys and
-- apps (anything else refused), presses queue in order (not replaced), on/off still replaces; a TV
-- action on a light is refused; the TV's on/off can be logged but never alerts; another household
-- can't read, choose or command it, and a viewer can't command it.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(33);

create temp table t_c (k text primary key, v jsonb) on commit drop;
grant all on t_c to public;
create function pg_temp.h(p_token text) returns text language sql immutable as
  $$ select encode(extensions.digest(convert_to(p_token, 'UTF8'), 'sha256'), 'hex') $$;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000008c001', 'p8c-owner@test.local'),
  ('00000000-0000-0000-0000-00000008c002', 'p8c-member@test.local'),
  ('00000000-0000-0000-0000-00000008c003', 'p8c-viewer@test.local'),
  ('00000000-0000-0000-0000-00000008c101', 'p8c-other@test.local');
insert into household (id, name) values
  ('00000000-0000-0000-0000-00000008caaa', 'TV home'),
  ('00000000-0000-0000-0000-00000008cbbb', 'Other home');
insert into household_member (household_id, user_id, role) values
  ('00000000-0000-0000-0000-00000008caaa', '00000000-0000-0000-0000-00000008c001', 'owner'),
  ('00000000-0000-0000-0000-00000008caaa', '00000000-0000-0000-0000-00000008c002', 'member'),
  ('00000000-0000-0000-0000-00000008caaa', '00000000-0000-0000-0000-00000008c003', 'viewer'),
  ('00000000-0000-0000-0000-00000008cbbb', '00000000-0000-0000-0000-00000008c101', 'owner');

create function pg_temp.k() returns text language sql immutable as
  $$ select pg_temp.h('bridge-key-tv-00000000000000000000000000000') $$;
set local role service_role;
insert into t_c values ('p', rpc_home_pair_start(pg_temp.k(), 'KTV1'));
reset role;
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-00000008c001","role":"authenticated"}';
insert into t_c values ('b', rpc_device_pair('00000000-0000-0000-0000-00000008caaa', (select v ->> 'code' from t_c where k = 'p'), 'HA', 'home'));
reset role;

-- ── What the bridge reports ───────────────────────────────────────────────────
set local role service_role;
select lives_ok($$select rpc_home_sync(pg_temp.k(), $j${"agent":"gedara-home 0.3.0","up":1,
  "catalog":[{"entity_id":"media_player.mitv_axfu0","domain":"media_player","kind":"tv","name":"Living Room","area":"Living Room","platform":"androidtv_remote"},
             {"entity_id":"light.hall","domain":"light","kind":"light","name":"Hall"}],
  "catalog_full":true,
  "states":[{"entity_id":"media_player.mitv_axfu0","state":"on","attrs":{"app_name":"YouTube","is_volume_muted":false,"volume_level":0.35,
              "app_id":"com.google.android.youtube.tv","entity_picture":"/api/x","volume_level_x":2}},
            {"entity_id":"light.hall","state":"off"}]}$j$)$$, 'a bridge reports a TV');
reset role;
-- Ids kept in t_c so they still work as another household (which can't read home_entity).
insert into t_c select 'e:' || entity_id, to_jsonb(id) from home_entity where household_id = '00000000-0000-0000-0000-00000008caaa';
create function pg_temp.tv() returns uuid language sql stable as $$ select (v #>> '{}')::uuid from t_c where k = 'e:media_player.mitv_axfu0' $$;
create function pg_temp.light() returns uuid language sql stable as $$ select (v #>> '{}')::uuid from t_c where k = 'e:light.hall' $$;
select is((select kind || '|' || domain || '|' || shown || '|' || controllable || '|' || logged || '|' || alert from home_entity where id = pg_temp.tv()),
  'tv|media_player|true|false|false|false', 'a new TV is shown, not controllable, not logged, no alert');
select is((select attrs from home_entity where id = pg_temp.tv()), '{"app_name":"YouTube","is_volume_muted":false,"volume_level":0.35}'::jsonb,
  'only app_name, is_volume_muted and volume_level are kept');
set local role service_role;
select lives_ok($$select rpc_home_sync(pg_temp.k(), '{"agent":"a","up":2,"states":[{"entity_id":"media_player.mitv_axfu0","state":"on",
  "attrs":{"app_name":"","is_volume_muted":"no","volume_level":3}}]}')$$, 'bad attrs are not an error …');
reset role;
select is((select attrs from home_entity where id = pg_temp.tv()), '{}'::jsonb, '… they are dropped');
set local role service_role;
select throws_ok($$select rpc_home_sync(pg_temp.k(), '{"agent":"a","up":3,"catalog":[{"entity_id":"light.tv_strip","domain":"light","kind":"tv","name":"x"}]}')$$,
  '23514', null, 'kind tv only for a media_player');
reset role;

-- ── The owner's chooser ───────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-00000008c002","role":"authenticated"}';
select throws_ok(format($$select rpc_home_command(%L, 'turn_on')$$, pg_temp.tv()), '42501', null, 'not controllable until the owner says so');
select throws_ok(format($$select rpc_home_entity_set(%L, '{"controllable":true}')$$, pg_temp.tv()), '42501', null, 'only the owner chooses');
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-00000008c001","role":"authenticated"}';
select is(rpc_home_entity_set(pg_temp.tv(), '{"controllable":true,"logged":true,"label":"TV"}') ->> 'controllable', 'true', 'the owner makes the TV controllable');
select throws_ok(format($$select rpc_home_entity_set(%L, '{"alert":true}')$$, pg_temp.tv()), '23514', null, 'a TV never alerts');
select is(rpc_home_entity_set(pg_temp.light(), '{"controllable":true}') ->> 'controllable', 'true', 'and the light, for the next checks');

-- ── Commands ──────────────────────────────────────────────────────────────────
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-00000008c002","role":"authenticated"}';
select lives_ok(format($$select rpc_home_command(%L, 'key', '{"key":"DPAD_UP"}')$$, pg_temp.tv()), 'the member presses Up');
select lives_ok(format($$select rpc_home_command(%L, 'key', '{"key":"DPAD_UP"}')$$, pg_temp.tv()), '… Up again');
select lives_ok(format($$select rpc_home_command(%L, 'key', '{"key":"DPAD_CENTER","extra":1}')$$, pg_temp.tv()), '… OK');
select lives_ok(format($$select rpc_home_command(%L, 'volume_up')$$, pg_temp.tv()), '… volume up');
select lives_ok(format($$select rpc_home_command(%L, 'volume_up')$$, pg_temp.tv()), '… volume up again');
select lives_ok(format($$select rpc_home_command(%L, 'open_app', '{"app":"dialog_play"}')$$, pg_temp.tv()), '… opens Dialog Play');
select lives_ok(format($$select rpc_home_command(%L, 'open_app', '{"app":"prime_video"}')$$, pg_temp.tv()), '… and Prime Video (migration 119)');
select lives_ok(format($$select rpc_home_command(%L, 'key', '{"key":"CHANNEL_UP"}')$$, pg_temp.tv()), '… Channel up (migration 120)');
select throws_ok(format($$select rpc_home_command(%L, 'key', '{"key":"POWER"}')$$, pg_temp.tv()), '23514', null, 'a key off the list is refused');
select throws_ok(format($$select rpc_home_command(%L, 'key', '{"key":"KEYCODE_SETTINGS"}')$$, pg_temp.tv()), '23514', null, '… so is any other key');
select throws_ok(format($$select rpc_home_command(%L, 'open_app', '{"app":"com.example.anything"}')$$, pg_temp.tv()), '23514', null, 'an app off the list is refused');
select throws_ok(format($$select rpc_home_command(%L, 'set_temperature', '{"temperature":24}')$$, pg_temp.tv()), '23514', null, 'AC commands are not for the TV');
select throws_ok(format($$select rpc_home_command(%L, 'volume_up')$$, pg_temp.light()), '23514', null, 'TV commands are not for a light');
select throws_ok(format($$select rpc_home_command(%L, 'key', '{"key":"HOME"}')$$, pg_temp.light()), '23514', null, '… nor keys');
reset role;
select is((select string_agg(action || coalesce(':' || coalesce(args ->> 'key', args ->> 'app'), ''), ',' order by created_at, id)
             from home_command where entity = pg_temp.tv() and status = 'queued'),
  'key:DPAD_UP,key:DPAD_UP,key:DPAD_CENTER,volume_up,volume_up,open_app:dialog_play,open_app:prime_video,key:CHANNEL_UP',
  'presses queue in order, none replaced, only the key or app kept in args');
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-00000008c001","role":"authenticated"}';
select lives_ok(format($$select rpc_home_command(%L, 'turn_off')$$, pg_temp.tv()), 'turn off …');
select lives_ok(format($$select rpc_home_command(%L, 'turn_on')$$, pg_temp.tv()), '… and on again before the bridge picked it');
reset role;
select is((select string_agg(action, ',') from home_command where entity = pg_temp.tv() and status = 'queued' and action in ('turn_on', 'turn_off')),
  'turn_on', 'on/off still replaces a waiting on/off');

-- ── Other people ──────────────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-00000008c003","role":"authenticated"}';
select throws_ok(format($$select rpc_home_command(%L, 'volume_down')$$, pg_temp.tv()), '42501', null, 'a viewer can''t press anything');
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-00000008c101","role":"authenticated"}';
select is((select count(*)::int from home_entity where kind = 'tv' and household_id = '00000000-0000-0000-0000-00000008caaa'), 0,
  'another household can''t see the TV');
select throws_ok(format($$select rpc_home_command(%L, 'turn_on')$$, pg_temp.tv()), '42501', null, '… or command it');
select throws_ok(format($$select rpc_home_entity_set(%L, '{"shown":false}')$$, pg_temp.tv()), '42501', null, '… or choose for it');
reset role;

select * from finish();
rollback;
