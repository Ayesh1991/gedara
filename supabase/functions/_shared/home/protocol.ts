// Home Assistant bridge protocol v1 (Phase 8; docs/home-assistant/protocol.md). The bridge on the
// Gedara Pi (devices/home-bridge) talks only to the home-agent Edge Function:
//   pair_start  { key_hash, hint, agent }            → { status: 'waiting', code (8 digits), expires_at } | { status: 'paired' }
//   pair_poll   header X-Gedara-Device: <its key>   → { status: 'waiting' | 'paired' | 'expired', device_id?, name?, household? }
//   sync        header X-Gedara-Device: <its key>   → SyncReply (wait: true holds the request up to 25 s
//                                                     until a command arrives)
// Shared by the function (Deno maps `zod` in its deno.json), the web app (`@home/protocol`) and the
// simulator (devices/home-bridge/tools/sim.ts). Device JSON is never trusted (CLAUDE.md rule 6):
// every field is bounded here and checked again in SQL. The Home Assistant token never appears in
// this protocol: it stays on the Pi.
import { z } from 'zod';

export const PROTOCOL_VERSION = 1;

/** Long-poll: `wait: true` (Pis before the log diet) holds the reply 25 s, a number that many seconds.
 *  55 s stays well under the API's 100 s cut-off and the function's 150 s limit. */
export const WAIT_DEFAULT_S = 25;
export const WAIT_MAX_S = 55;
export function waitMs(wait: boolean | number | undefined): number {
  if (wait === true) return WAIT_DEFAULT_S * 1000;
  return typeof wait === 'number' ? Math.min(Math.max(wait, 1), WAIT_MAX_S) * 1000 : 0;
}

/** The bridge's own key: 43 characters of base64url, made on the Pi, never stored anywhere else. */
export const DeviceKey = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const sha256 = z.string().regex(/^[0-9a-fA-F]{64}$/);
const uuid = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
const text = (max: number) => z.string().max(max);

/** What Gedara shows from Home Assistant: doors and windows (binary_sensors), lights, switches, the AC;
 *  (Phase 8b, from ESPHome devices only) people detected, other binary sensors and sensor values; and
 *  (Phase 8c) a Google TV from HA's Android TV Remote integration (media_player, kind `tv`). */
export const KINDS = ['door', 'window', 'light', 'switch', 'climate', 'presence', 'binary', 'sensor', 'tv'] as const;
export type HomeKind = (typeof KINDS)[number];
export const DOMAINS = ['binary_sensor', 'light', 'switch', 'climate', 'sensor', 'media_player'] as const;
export type HomeDomain = (typeof DOMAINS)[number];
/** The only commands there are; the bridge maps them to switch/light/climate/media_player/remote
 *  services and nothing else. TV-only: play_pause … open_app (Phase 8c). */
export const ACTIONS = [
  'turn_on',
  'turn_off',
  'set_temperature',
  'set_hvac_mode',
  'play_pause',
  'volume_up',
  'volume_down',
  'volume_mute',
  'key',
  'open_app',
] as const;
export type HomeAction = (typeof ACTIONS)[number];
/** The TV keys Gedara can press (remote.send_command); checked again in SQL and on the Pi. */
export const TV_KEYS = [
  'DPAD_UP',
  'DPAD_DOWN',
  'DPAD_LEFT',
  'DPAD_RIGHT',
  'DPAD_CENTER',
  'BACK',
  'HOME',
  'SETTINGS',
  /** The remote's Exit button (Android has no EXIT key). */
  'ESCAPE',
  'CHANNEL_UP',
  'CHANNEL_DOWN',
] as const;
export type TvKey = (typeof TV_KEYS)[number];
/** The apps Gedara can open; the bridge maps each to its Android package. */
export const TV_APPS = ['youtube', 'netflix', 'apple_tv', 'prime_video', 'dialog_play'] as const;
export type TvApp = (typeof TV_APPS)[number];
export const HA_STATES = ['connected', 'connecting', 'auth_failed', 'unreachable'] as const;
export type HaState = (typeof HA_STATES)[number];

export const EntityId = z.string().regex(/^[a-z_]{1,30}\.[a-z0-9_]{1,120}$/);

export const PairStart = z.object({
  action: z.literal('pair_start'),
  key_hash: sha256,
  hint: z.string().regex(/^[A-Za-z0-9_-]{4}$/),
  agent: text(40).optional(),
});

export const CatalogItem = z
  .object({
    entity_id: EntityId,
    domain: z.enum(DOMAINS),
    kind: z.enum(KINDS),
    name: z.string().min(1).max(100),
    area: text(60).nullable().optional(),
    device_class: text(30).nullable().optional(),
    /** The HA integration it comes from ("esphome" …). */
    platform: text(40).nullable().optional(),
    /** Sensors: their unit ("°C", "%"). */
    unit: text(12).nullable().optional(),
  })
  .refine((e) => e.entity_id.startsWith(`${e.domain}.`), 'entity_id must be in its domain')
  .refine(
    (e) =>
      e.domain === 'binary_sensor'
        ? ['door', 'window', 'presence', 'binary'].includes(e.kind)
        : e.domain === 'sensor'
          ? e.kind === 'sensor'
          : e.domain === 'media_player'
            ? e.kind === 'tv'
            : e.kind === e.domain,
    'kind must match the domain',
  );
export type CatalogItem = z.infer<typeof CatalogItem>;

const num = z.number().finite().min(-50).max(100);
export const ClimateAttrs = z
  .object({
    current_temperature: num.nullable(),
    temperature: num.nullable(),
    min_temp: num,
    max_temp: num,
    target_temp_step: num,
    hvac_modes: z.array(text(20)).max(10),
  })
  .partial();
export type ClimateAttrs = z.infer<typeof ClimateAttrs>;

/** What Gedara shows of a TV (Phase 8c): the app in front, mute, volume 0–1. */
export const TvAttrs = z
  .object({
    app_name: z.string().min(1).max(40),
    is_volume_muted: z.boolean(),
    volume_level: z.number().finite().min(0).max(1),
  })
  .partial();
export type TvAttrs = z.infer<typeof TvAttrs>;

export const StateReport = z.object({
  entity_id: EntityId,
  state: text(30),
  /** One object for both: Zod drops unknown keys, so a union would strip one side's. SQL keeps
   *  the AC's keys for an AC and the TV's for a TV. */
  attrs: ClimateAttrs.extend(TvAttrs.shape).optional(),
  changed_at: z.iso.datetime({ offset: true }).optional(),
});
export type StateReport = z.infer<typeof StateReport>;

/** One change for the house log, with Home Assistant's own time (Phase 8b). */
export const EventReport = z.object({
  entity_id: EntityId,
  state: text(30),
  at: z.iso.datetime({ offset: true }),
});
export type EventReport = z.infer<typeof EventReport>;

export const BridgeStatus = z.object({
  ha: z.enum(HA_STATES),
  ha_version: text(20).optional(),
  entities: z.number().int().min(0).max(10_000).optional(),
});

export const SyncRequest = z.object({
  action: z.literal('sync'),
  v: z.literal(PROTOCOL_VERSION),
  agent: text(32),
  up: z.number().int().min(0).max(4_294_967_295),
  /** Hold the reply until there is something to do: true = 25 s (older Pis), or seconds (≤ 55). */
  wait: z.union([z.boolean(), z.number().int().min(1).max(WAIT_MAX_S)]).optional(),
  status: BridgeStatus.optional(),
  catalog: z.array(CatalogItem).max(400).optional(),
  /** The catalog is everything HA has: entities not in it are removed from Gedara. */
  catalog_full: z.boolean().optional(),
  states: z.array(StateReport).max(400).optional(),
  events: z.array(EventReport).max(400).optional(),
  done: z.array(z.object({ id: uuid, ok: z.boolean(), error: text(200).optional() })).max(50).optional(),
});
export type SyncRequest = z.infer<typeof SyncRequest>;

export interface HomeCommand {
  id: string;
  entity_id: string;
  action: HomeAction;
  args: { temperature?: number; hvac_mode?: string; key?: TvKey; app?: TvApp };
}

export interface SyncReply {
  ok: true;
  fn_version: string;
  device_id: string;
  name: string;
  commands: HomeCommand[];
  /** Gedara has no entities from this bridge yet: send the whole catalog. */
  need_catalog: boolean;
}
