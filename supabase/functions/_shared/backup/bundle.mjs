// What is inside a Gedara backup (Phase 13), before it is gzipped and locked (./envelope.mjs).
// Plain JavaScript, shared by the backup-run Edge Function, scripts/backup-restore.mjs and tests.
//
// One line of JSON per part (NDJSON):
//   {"manifest": {...}}                         what this is: when, which household, schema version,
//                                                per table the row count and the SHA-256 of its rows
//   {"table": "<name>", "rows": [ ...rows ]}    one line per table, rows exactly as Postgres wrote them
//   {"users": [ {id, email, created_at} ]}      the household's people
//   {"files": [ {path, name, bytes} ]}          stored files and their locked copy in Drive (files/<name>)
// The rows text is never parsed by the function: Postgres writes it, the checksum is taken over it,
// and it is put on its line as it is.
import { sha256 } from './envelope.mjs';

export const FORMAT = 'gedara-backup';
const TABLE_PREFIX = '{"table":';

/**
 * @param {{ created_at: string, household_id: string, schema_version: number, fn_version: string }} info
 * @param {Array<{ name: string, rows: number, data: string }>} tables
 * @param {unknown[]} users
 * @param {unknown[]} files
 */
export async function buildBundle(info, tables, users, files) {
  /** @type {Record<string, { rows: number, sha256: string }>} */
  const summary = {};
  for (const t of tables) {
    // One line per table: a raw line break would cut the table in two.
    if (t.data.includes('\n') || t.data.includes('\r')) throw new Error(`table ${t.name}: rows must be on one line`);
    summary[t.name] = { rows: t.rows, sha256: await sha256(t.data) };
  }
  const manifest = { format: FORMAT, v: 1, ...info, tables: summary, users: users.length, files: files.length };
  const lines = [JSON.stringify({ manifest })];
  for (const t of tables) lines.push(`${TABLE_PREFIX}${JSON.stringify(t.name)},"rows":${t.data}}`);
  lines.push(JSON.stringify({ users }), JSON.stringify({ files }));
  return { text: lines.join('\n') + '\n', manifest };
}

/**
 * Read a bundle back and check every table against its checksum and row count.
 * @param {string} text
 * @returns {Promise<{ manifest: any, tables: Map<string, { text: string, rows: unknown[] }>, users: any[], files: any[] }>}
 */
export async function readBundle(text) {
  const lines = text.split('\n').filter(Boolean);
  const manifest = JSON.parse(lines[0] ?? '{}').manifest;
  if (manifest?.format !== FORMAT || manifest?.v !== 1) throw new Error('not a Gedara backup bundle');
  /** @type {Map<string, { text: string, rows: unknown[] }>} */
  const tables = new Map();
  let users = [];
  let files = [];
  for (const line of lines.slice(1)) {
    if (line.startsWith(TABLE_PREFIX)) {
      const m = /^\{"table":("(?:[^"\\]|\\.)*"),"rows":/.exec(line);
      if (!m || !line.endsWith('}')) throw new Error('damaged table line');
      const name = JSON.parse(m[1]);
      const data = line.slice(m[0].length, -1);
      const want = manifest.tables?.[name];
      if (!want) throw new Error(`table ${name} is not in the manifest`);
      if ((await sha256(data)) !== want.sha256) throw new Error(`table ${name} does not match its checksum`);
      const rows = JSON.parse(data);
      if (!Array.isArray(rows) || rows.length !== want.rows) throw new Error(`table ${name} has ${rows?.length} rows, the manifest says ${want.rows}`);
      tables.set(name, { text: data, rows });
    } else {
      const part = JSON.parse(line);
      if (Array.isArray(part.users)) users = part.users;
      else if (Array.isArray(part.files)) files = part.files;
    }
  }
  const missing = Object.keys(manifest.tables ?? {}).filter((n) => !tables.has(n));
  if (missing.length) throw new Error(`missing tables: ${missing.join(', ')}`);
  return { manifest, tables, users, files };
}

/** Backup file name: gedara-<first 8 of the household id>-YYYYMMDD-HHMM.gbk (UTC). @param {string} household @param {Date} at */
export function backupName(household, at) {
  const p = (/** @type {number} */ n) => String(n).padStart(2, '0');
  return `gedara-${household.slice(0, 8)}-${at.getUTCFullYear()}${p(at.getUTCMonth() + 1)}${p(at.getUTCDate())}-${p(at.getUTCHours())}${p(at.getUTCMinutes())}.gbk`;
}

/** @param {string} name */
export function parseBackupName(name) {
  const m = /^gedara-([0-9a-f]{8})-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})\.gbk$/.exec(name);
  if (!m) return null;
  return { household8: m[1], at: new Date(Date.UTC(+m[2], +m[3] - 1, +m[4], +m[5], +m[6])) };
}

/**
 * Which backups to delete: keep the newest of each of the last 7 days, of the last 8 weeks and of
 * the last 12 months (UTC), and always the newest one. Other files in the folder are never touched.
 * @template {{ name: string }} F
 * @param {F[]} files @param {string} household8
 * @returns {{ keep: F[], remove: F[] }}
 */
export function retention(files, household8) {
  const ours = files
    .map((f) => ({ f, p: parseBackupName(f.name) }))
    .filter((x) => x.p && x.p.household8 === household8)
    .sort((a, b) => /** @type {any} */ (b.p).at - /** @type {any} */ (a.p).at);
  const keep = new Set();
  /** @param {(d: Date) => string} bucket @param {number} count */
  const newestPer = (bucket, count) => {
    const seen = new Set();
    for (const x of ours) {
      const k = bucket(/** @type {any} */ (x.p).at);
      if (seen.has(k)) continue;
      seen.add(k);
      if (seen.size > count) break;
      keep.add(x.f);
    }
  };
  const day = (/** @type {Date} */ d) => d.toISOString().slice(0, 10);
  const week = (/** @type {Date} */ d) => {
    const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); // Monday of that week
    return day(t);
  };
  const month = (/** @type {Date} */ d) => d.toISOString().slice(0, 7);
  if (ours.length) keep.add(ours[0].f);
  newestPer(day, 7);
  newestPer(week, 8);
  newestPer(month, 12);
  return { keep: ours.filter((x) => keep.has(x.f)).map((x) => x.f), remove: ours.filter((x) => !keep.has(x.f)).map((x) => x.f) };
}

/**
 * The rows of a table's JSON array exactly as the backup wrote them, one string per row (no parse
 * and re-write: that would turn 100.00 inside a jsonb value into 100). @param {string} text
 */
export function* rawRows(text) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  let start = -1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === '"') inString = false;
      continue;
    }
    if (c === '"') inString = true;
    else if (c === '{' || c === '[') {
      if (depth === 1 && start < 0) start = i;
      depth++;
    } else if (c === '}' || c === ']') {
      depth--;
      if (depth === 1 && start >= 0) {
        yield text.slice(start, i + 1);
        start = -1;
      }
    }
  }
}
