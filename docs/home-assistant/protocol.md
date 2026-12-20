# Home Assistant bridge protocol v1 (for developers)

Code: `supabase/functions/_shared/home/protocol.ts` (Zod, shared by the function, the web app as
`@home/protocol`, and the simulator), `supabase/functions/home-agent/index.ts`,
`devices/home-bridge/gedara_home_bridge.py`, migrations 75–76.

## Bridge ↔ Home Assistant (home network)
Home Assistant's websocket API, `ws://<ha>:8123/api/websocket`, authenticated with a long-lived token
of a **non-admin** HA user. The bridge uses only:
`get_states`, `config/entity_registry/list`, `config/device_registry/list`, `config/area_registry/list`
(rooms; optional), `subscribe_events` for `state_changed` and the three `*_registry_updated` events,
`call_service`, `ping`. `call_service` is limited in the bridge's code (`ALLOWED`) to
`switch|light.turn_on|turn_off` and `climate.turn_on|turn_off|set_temperature|set_hvac_mode`, on an entity
the bridge reported, with the temperature inside the entity's `min_temp…max_temp` in half degrees
and a mode from its `hvac_modes` (`plan_call`, unit-tested in `test_bridge.py`).

What is reported (`build_catalog`): `binary_sensor` with `device_class` door / window / opening /
garage_door (→ door or window), `light`, `switch`, `climate`; not disabled, hidden, or config /
diagnostic entities. For climate only `current_temperature, temperature, min_temp, max_temp,
target_temp_step, hvac_modes` (checked again by `private.home_attrs`).

## Bridge ↔ Gedara (HTTPS, home-agent Edge Function)
| Action | Body | Reply |
|---|---|---|
| `pair_start` | `{ key_hash, hint, agent }` (no key header) | `{ status: 'waiting', code, expires_at }` or `{ status: 'paired' }` |
| `pair_poll` | header `X-Gedara-Device: <key>` | `{ status: 'waiting' \| 'paired' \| 'expired', device_id?, name?, household? }` |
| `sync` | header + `{ v: 1, agent, up, wait?, status?, catalog?, catalog_full?, states?, done? }` | `{ device_id, name, commands: [{ id, entity_id, action, args }], need_catalog }` |

- `wait: true` and nothing to do: the function waits **inside Postgres** (`rpc_home_wait`, every
  0.3 s, at most 7 s a call: PostgREST's `statement_timeout` is 8 s) for up to 25 s, then picks
  commands with `rpc_home_pending`. About 5 logged requests per quiet 25 s.
- Log diet (home-agent-3, bridge 0.2.1): those RPCs run straight in Postgres (`_shared/db/direct.ts`), not
  through PostgREST, so the gateway logs none of them (supabase-js is the fallback for a minute if the
  connection fails); `wait` may be seconds (≤ 55, `true` = 25 s) and the bridge sends `wait: 55` with a
  75 s timeout. Online = heard from in the last 150 s. GET shows `db: "direct" | "rest"`.
- The bridge reports changes in a short sync ~1 s after they happen (batched), an AC's room
  temperature at most every 5 minutes (`Throttle`), the full catalog on start and when HA's
  registries change. No report when nothing changed: the long-poll carries the status.
- Commands expire after 60 s; `done: [{ id, ok, error? }]` closes them (`failed` keeps the reason).
- Limits: 400 catalog items / states and 50 results per sync, 256 KB body, 60 (120 since Phase 8c) commands a minute per
  household; one bridge per household; the bridge's key in `home_token` only (a speaker's or the
  scale's key can't be used here).

## Phase 8b additions (gedara-home 0.2.0, home-agent-2, migrations 96–97)
- Catalog items carry `platform` (HA integration) and `unit`; kinds `presence` (binary_sensor motion /
  occupancy / presence), `binary` (other binary sensors) and `sensor` (numeric, with a unit or state_class)
  are reported **only when `platform == "esphome"`** (cameras are never reported).
- `sync.events: [{ entity_id, state, at }]` (≤ 400): every state change with HA's `last_changed`. Doors,
  windows, lights, switches and the AC go within ~1 s; people and sensors are batched every 30 s; a
  sensor's value goes at most every 5 min or when it moves (0.5 °, 2 %, else 10 %) (`SensorGate`).
- `rpc_home_sync` stores events of `logged` entities in `home_event` (once per entity and time, from the
  last 2 days) and returns `alerts` (each person's `home_alert_pref`, the household's night, the entity's
  `alert`, throttled through `home_alert_sent`); home-agent sends them with Web Push and **strips them from
  the reply** (they hold the phones' push addresses).

## Phase 8c additions: the TV (gedara-home 0.3.0, home-agent-4, migration 118)
- Kind `tv`, domain `media_player`, reported **only when `platform == "androidtv_remote"`** (HA's Android
  TV Remote integration; Chromecast, Spotify and other media players are never reported). The bridge
  pairs it with the `remote.*` entity of the same HA device (`tv_remotes`) and keeps that to itself:
  Gedara never sees or names the remote entity.
- State attrs: `app_name` (1–40 characters), `is_volume_muted` (boolean), `volume_level` (0–1); checked
  by `TvAttrs` (Zod) and again by `private.home_tv_attrs`. `StateReport.attrs` is one object with the
  AC's and the TV's keys (Zod drops unknown keys, so a union would strip one side's); SQL keeps the AC's
  for an AC and the TV's for a TV.
- New actions, TV only: `play_pause`, `volume_up`, `volume_down`, `volume_mute`, `key { key }`,
  `open_app { app }`; plus `turn_on` / `turn_off`. Since 0.15.1 (migration 119, bridge 0.3.1) the apps
  include `prime_video`, and the bridge opens each by its **link**, not its package (the Xiaomi TV ignored
  `remote.turn_on { activity: <package> }` without an error). Dialog Play (`com.dialog.app.atv`) answers
  no link: bridge 0.3.2 opens its Play Store page and sends `DPAD_CENTER` 3 s later (`then_ok`), after
  reporting the command done. This TV always reports `app_id` = `com.google.android.tv.remote.service`,
  so the card can't show the app in front. Keys: `DPAD_UP|DOWN|LEFT|RIGHT|CENTER`, `BACK`, `HOME`, `SETTINGS`, `ESCAPE` (the remote's Exit), `CHANNEL_UP|DOWN`
  (`TV_KEYS`). Apps: `youtube`, `netflix`, `apple_tv`, `prime_video`, `dialog_play` (`TV_APPS`); the bridge
  maps each to the link it opens (`TV_APPS` in the bridge; a missing one is refused). Checked in
  `rpc_home_command` **and** in the bridge's `plan_tv`.
- What the bridge calls: on / off / play-pause / volume → `media_player.turn_on|turn_off|media_play_pause|
  volume_up|volume_down` on the TV; mute → `media_player.volume_mute { is_volume_muted: not now }`;
  `key` → `remote.send_command { command }` and `open_app` → `remote.turn_on { activity: <link> }` on
  its remote. `plan_call` now returns the target entity too.
- Presses queue in order: only on/off, temperature and mode replace a waiting command of their kind;
  `home_command.created_at` defaults to `clock_timestamp()` so commands are never tied. The household
  limit is **120** commands a minute (was 60). The web app sends presses without waiting for each to be
  confirmed (no busy state, no polling per press); on/off still waits. Expect ~0.5–1.5 s per press
  through the long-poll.
- A new TV is shown but **not controllable** until the owner turns Control on; its changes can be logged
  (Log switch, off by default) and it never alerts. The TV is an urgent kind on the bridge (changes go
  within ~1 s).

