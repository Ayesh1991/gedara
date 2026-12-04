// Open, check or restore a Gedara backup (Phase 13). Runs on the PC; nothing leaves it except the
// SQL it sends to the database you point it at.
//
//   node scripts/backup-restore.mjs open    <backup.gbk>
//       Unlock it with the passphrase and check every table against its checksum. Changes nothing.
//   node scripts/backup-restore.mjs check   <backup.gbk> [--db-url <url>]
//       Also ask the database (default: the linked project, i.e. staging) to read every row as its
//       table's row type — proves the backup would go back in. Writes nothing.
//   node scripts/backup-restore.mjs restore <backup.gbk> --empty-project [--db-url <url>] [--files <folder>]
//       Disaster restore into a NEW, EMPTY project that has the same migrations: the household's
//       people (same ids, same emails), every row, then (with --files: the downloaded Drive "files"
//       folder) every photo / receipt / manual back into Storage. Refuses if the household exists.
//
// Options: --key <gedara-backup-key.json> (default: next to the backup). The passphrase is asked for
// (hidden); for scripted tests it may come from GEDARA_BACKUP_PASSPHRASE.
// SQL goes through the Supabase CLI (`supabase db query`), like scripts/sql-test.mjs: --linked by
// default (log in and `supabase link` first), or --db-url for any database.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { rawRows, readBundle } from '../supabase/functions/_shared/backup/bundle.mjs';
import { decrypt, gunzip, openKeyFile, readHeader } from '../supabase/functions/_shared/backup/envelope.mjs';

const CHUNK_BYTES = 800_000;
const args = process.argv.slice(2);
const [mode, file] = args;
/** @param {string} name */
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const usage = () => {
  console.error('Usage: node scripts/backup-restore.mjs open|check|restore <backup.gbk> [--key <key.json>] [--db-url <url>] [--files <folder>] [--empty-project]');
  process.exit(2);
};
if (!['open', 'check', 'restore'].includes(mode ?? '') || !file) usage();

/** Hidden question on the terminal. @param {string} prompt */
function ask(prompt) {
  if (process.env.GEDARA_BACKUP_PASSPHRASE) return Promise.resolve(process.env.GEDARA_BACKUP_PASSPHRASE);
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    /** @type {any} */ (rl)._writeToOutput = (/** @type {string} */ s) => {
      if (s.startsWith(prompt)) process.stdout.write(prompt);
    };
    rl.question(prompt, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

// ── Open ────────────────────────────────────────────────────────────────────
const blob = new Uint8Array(readFileSync(file));
let header;
try {
  ({ header } = readHeader(blob));
} catch (e) {
  console.error(`${file}: ${/** @type {Error} */ (e).message}`);
  process.exit(1);
}
if (header.kind !== 'backup') {
  console.error(`${file} is a locked ${header.kind ?? 'file'}, not a backup.`);
  process.exit(1);
}
const keyPath = opt('--key') ?? path.join(path.dirname(path.resolve(file)), 'gedara-backup-key.json');
if (!existsSync(keyPath)) {
  console.error(`The key file is not at ${keyPath}. Download gedara-backup-key.json from the Drive folder next to the backup, or pass --key.`);
  process.exit(1);
}
let privateKey;
try {
  privateKey = await openKeyFile(JSON.parse(readFileSync(keyPath, 'utf8')), await ask('Backup passphrase: '));
} catch (e) {
  console.error(/** @type {Error} */ (e).message);
  process.exit(1);
}
/** @type {Awaited<ReturnType<typeof readBundle>>} */
let bundle;
try {
  const { bytes } = await decrypt(blob, privateKey);
  bundle = await readBundle(new TextDecoder().decode(await gunzip(bytes)));
} catch (e) {
  console.error(`The backup could not be read: ${/** @type {Error} */ (e).message}`);
  process.exit(1);
}
const { manifest } = bundle;
const total = [...bundle.tables.values()].reduce((s, t) => s + t.rows.length, 0);
console.log(`Backup of ${manifest.created_at} · household ${manifest.household_id} · schema ${manifest.schema_version}`);
console.log(`  ${bundle.tables.size} tables, ${total} rows, ${bundle.users.length} people, ${bundle.files.length} stored files — every table matches its checksum.`);
const biggest = [...bundle.tables].sort((a, b) => b[1].rows.length - a[1].rows.length).slice(0, 6);
console.log(`  Largest: ${biggest.map(([n, t]) => `${n} ${t.rows.length}`).join(', ')}`);
if (mode === 'open') process.exit(0);

// ── SQL through the Supabase CLI ────────────────────────────────────────────
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const shell = process.platform === 'win32';
const dbUrl = opt('--db-url');
const target = dbUrl ? ['--db-url', dbUrl] : ['--linked'];
const tmp = mkdtempSync(path.join(tmpdir(), 'gedara-restore-'));
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));
let calls = 0;

/** Runs ONE SQL statement; when `answer`, it returns one column `r` = 'GDRESULT:<text>'. @param {string} sql */
function query(sql, answer = true) {
  const f = path.join(tmp, `q${++calls}.sql`);
  writeFileSync(f, sql);
  let out = '';
  try {
    out = execFileSync(npx, ['--yes', 'supabase@2.121.0', 'db', 'query', ...target, '-f', f], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], shell, maxBuffer: 64 * 1024 * 1024,
    });
  } catch (e) {
    const err = /** @type {{ stdout?: string, stderr?: string }} */ (e);
    const text = `${err.stdout ?? ''}${err.stderr ?? ''}`;
    throw new Error((/ERROR:\s+([^\n"]+)/.exec(text)?.[1] ?? text.trim().split('\n').slice(-2).join(' ')).slice(0, 300));
  }
  if (!answer) return '';
  const m = /GDRESULT:([^"\s|]*)/.exec(out);
  if (!m) throw new Error(`unexpected answer from the database: ${out.trim().slice(0, 200)}`);
  return m[1];
}

/** A dollar-quoted literal whose tag is not in the text. @param {string} text */
function literal(text) {
  let tag = 'gd';
  while (text.includes(`$${tag}$`)) tag = `gd${Math.random().toString(36).slice(2, 8)}`;
  return `$${tag}$${text}$${tag}$`;
}

/** Each table's rows in pieces of at most CHUNK_BYTES of JSON, as raw text. */
function* pieces() {
  for (const [name, t] of bundle.tables) {
    /** @type {string[]} */
    let part = [];
    let size = 2;
    for (const row of rawRows(t.text)) {
      if (part.length && size + row.length + 1 > CHUNK_BYTES) {
        yield { name, json: `[${part.join(',')}]`, count: part.length };
        part = [];
        size = 2;
      }
      part.push(row);
      size += row.length + 1;
    }
    if (part.length) yield { name, json: `[${part.join(',')}]`, count: part.length };
  }
}

/** Send all rows, several pieces per call, and add up the rows the database counted per table. @param {boolean} checkOnly */
function sendRows(checkOnly) {
  /** @type {Map<string, number>} */
  const counted = new Map();
  /** @type {Array<{ name: string, json: string, count: number }>} */
  let batch = [];
  let size = 0;
  const flush = () => {
    if (!batch.length) return;
    const values = batch.map((p, i) => `(${i}, ${literal(p.name)}, private.backup_restore_table(${literal(p.name)}, ${literal(p.json)}::jsonb, ${checkOnly}))`);
    const r = query(`select 'GDRESULT:' || string_agg(t || '=' || n, ',' order by i) as r from (values ${values.join(',\n')}) v(i, t, n);`);
    for (const pair of r.split(',')) {
      const [t, n] = pair.split('=');
      counted.set(t, (counted.get(t) ?? 0) + Number(n));
    }
    process.stdout.write(`\r  ${[...counted.values()].reduce((s, n) => s + n, 0)} / ${total} rows`);
    batch = [];
    size = 0;
  };
  for (const p of pieces()) {
    const len = p.json.length;
    if (batch.length && size + len > CHUNK_BYTES) flush();
    batch.push(p);
    size += len;
  }
  flush();
  process.stdout.write('\n');
  const wrong = [...bundle.tables].filter(([n, t]) => (counted.get(n) ?? 0) !== t.rows.length).map(([n]) => n);
  return wrong;
}

const where = dbUrl ? 'the database at --db-url' : 'the linked project';
try {
  const schema = Number(query("select 'GDRESULT:' || public.schema_version() as r;"));
  if (schema !== manifest.schema_version) {
    console.error(`${where} is at schema ${schema}, the backup at ${manifest.schema_version}: they must be the same to restore (ask for help).`);
    process.exit(1);
  }

  if (mode === 'check') {
    console.log(`Checking every row against ${where} (schema ${schema}); nothing is written …`);
    const wrong = sendRows(true);
    if (wrong.length) throw new Error(`these tables did not read back completely: ${wrong.join(', ')}`);
    console.log(`OK: all ${total} rows of ${bundle.tables.size} tables read back as their tables' rows. The backup can be restored.`);
    process.exit(0);
  }

  // ── Restore ─────────────────────────────────────────────────────────────
  if (!args.includes('--empty-project')) {
    console.error('A restore writes into the target. Run it only on a new, empty project with the same migrations, and add --empty-project.');
    process.exit(2);
  }
  const exists = Number(query(`select 'GDRESULT:' || count(*) as r from public.household where id = ${literal(manifest.household_id)}::uuid;`));
  if (exists) {
    console.error(`The household ${manifest.household_id} already exists in ${where}: nothing was written.`);
    process.exit(1);
  }
  console.log(`Restoring into ${where} …`);
  // People first, with their ids, without triggers (a sign-up trigger would add memberships twice).
  query(`
do $gdusers$
declare
  u jsonb;
  have_identities boolean := to_regclass('auth.identities') is not null;
  cols text[];
begin
  -- a plain SET: Supabase lets the postgres role change this setting only that way
  set local session_replication_role = replica;
  select array_agg(column_name::text) into cols from information_schema.columns where table_schema = 'auth' and table_name = 'users';
  for u in select value from jsonb_array_elements(${literal(JSON.stringify(bundle.users))}::jsonb) loop
    if exists (select 1 from auth.users where id = (u ->> 'id')::uuid) then continue; end if;
    execute format('insert into auth.users (%s) select %s',
      array_to_string(array_remove(array[
        'id', 'email', 'created_at',
        case when 'instance_id' = any (cols) then 'instance_id' end,
        case when 'aud' = any (cols) then 'aud' end,
        case when 'role' = any (cols) then 'role' end,
        case when 'email_confirmed_at' = any (cols) then 'email_confirmed_at' end,
        case when 'updated_at' = any (cols) then 'updated_at' end,
        case when 'raw_app_meta_data' = any (cols) then 'raw_app_meta_data' end,
        case when 'raw_user_meta_data' = any (cols) then 'raw_user_meta_data' end], null), ', '),
      array_to_string(array_remove(array[
        quote_literal(u ->> 'id') || '::uuid', quote_literal(u ->> 'email'), quote_literal(u ->> 'created_at') || '::timestamptz',
        case when 'instance_id' = any (cols) then '''00000000-0000-0000-0000-000000000000''::uuid' end,
        case when 'aud' = any (cols) then '''authenticated''' end,
        case when 'role' = any (cols) then '''authenticated''' end,
        case when 'email_confirmed_at' = any (cols) then 'now()' end,
        case when 'updated_at' = any (cols) then 'now()' end,
        case when 'raw_app_meta_data' = any (cols) then '''{"provider":"email","providers":["email"]}''::jsonb' end,
        case when 'raw_user_meta_data' = any (cols) then '''{}''::jsonb' end], null), ', '));
    if have_identities then
      execute 'insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at) values ($1, $1, $2, ''email'', $3, now(), now()) on conflict do nothing'
        using (u ->> 'id')::uuid, u ->> 'id', jsonb_build_object('sub', u ->> 'id', 'email', u ->> 'email', 'email_verified', true);
    end if;
  end loop;
end
$gdusers$;`, false);
  const people = query(`select 'GDRESULT:' || count(*) as r from auth.users where id in (select (value ->> 'id')::uuid from jsonb_array_elements(${literal(JSON.stringify(bundle.users))}::jsonb));`);
  console.log(`  ${people} of ${bundle.users.length} people in place`);
  const wrong = sendRows(false);
  if (wrong.length) throw new Error(`these tables were not restored completely: ${wrong.join(', ')} — start again on a new empty project`);
  query("select 'GDRESULT:' || private.backup_restore_finish() as r;");
  console.log(`  ${total} rows in ${bundle.tables.size} tables restored; counters moved on.`);

  const filesDir = opt('--files');
  if (filesDir) {
    const { config } = await import('dotenv');
    config({ path: '.env.local', quiet: true });
    const url = process.env.VITE_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('--files needs VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY of the NEW project in .env.local');
    const { createClient } = await import('@supabase/supabase-js');
    const storage = createClient(url, key, { auth: { persistSession: false } }).storage;
    const have = new Set(readdirSync(filesDir));
    const types = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', pdf: 'application/pdf', mp3: 'audio/mpeg' };
    let put = 0;
    let missingFiles = 0;
    for (const f of bundle.files) {
      if (!have.has(f.name)) {
        missingFiles++;
        continue;
      }
      const { bytes } = await decrypt(new Uint8Array(readFileSync(path.join(filesDir, f.name))), privateKey);
      const ext = /** @type {keyof typeof types} */ (String(f.path).split('.').pop()?.toLowerCase() ?? '');
      const { error } = await storage.from('household-files').upload(f.path, bytes, { upsert: true, contentType: types[ext] ?? 'application/octet-stream' });
      if (error) throw new Error(`file ${f.path}: ${error.message}`);
      put++;
      process.stdout.write(`\r  ${put} / ${bundle.files.length} files`);
    }
    process.stdout.write('\n');
    if (missingFiles) console.log(`  ${missingFiles} files were not in ${filesDir} (download the whole "files" folder from Drive).`);
  }
  console.log('Done. Sign in with the same email address as before.');
} catch (e) {
  console.error(`\nStopped: ${/** @type {Error} */ (e).message}`);
  process.exit(1);
}
