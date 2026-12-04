// backup-run — the automatic backup (Phase 13, migration 116).
//
// Nightly (pg_cron 02:30 Colombo, X-Gedara-Cron) for every household with backup switched on, or
// "Back up now" from Settings › Backup (the owner's own session, checked by rpc_backup_request):
//   1. every household table (private.backup_tables: no device keys or other secrets) is read as
//      JSON text by Postgres over the direct connection, with the household's people, into one
//      bundle (../_shared/backup/bundle.mjs) with a row count and SHA-256 per table;
//   2. gzipped and locked with the owner's PUBLIC key (../_shared/backup/envelope.mjs) — this
//      function can lock but never open a backup;
//   3. uploaded to the owner's "Gedara backups" Drive folder (drive.file: Gedara sees only what it
//      made) as gedara-<household>-YYYYMMDD-HHMM.gbk; older ones thinned to 7 daily / 8 weekly /
//      12 monthly (../_shared/backup/bundle.mjs retention);
//   4. stored files not yet in Drive (photos, receipts, manuals) are locked one by one into
//      files/<sha256 of the path>.gbk, as many as fit in the time left (the rest next night);
//   5. the run is recorded (backup_run): ok or failed with a short reason the owner sees.
// The reply comes at once (202); the work continues in the background (EdgeRuntime.waitUntil).
// Logs: one line per run with sizes and counts — never rows, file names, tokens or keys.
// Secrets: GDRIVE_CLIENT_ID, GDRIVE_CLIENT_SECRET, GDRIVE_REFRESH_TOKEN, BACKUP_FOLDER_ID,
// BACKUP_PUBLIC_KEY (scripts/backup-setup.mjs) + the platform's SUPABASE_*. Bump FN_VERSION on deploy.
import postgres from 'npm:postgres@3.4.7';
import { createClient } from 'npm:@supabase/supabase-js@2.116.0';
import { backupName, buildBundle, retention } from '../_shared/backup/bundle.mjs';
import { DriveError, driveClient } from '../_shared/backup/drive.mjs';
import { encrypt, gzip, importPublicKey, sha256 } from '../_shared/backup/envelope.mjs';

const FN_VERSION = 'backup-run-1';
/** The free plan's wall clock is 150 s: files stop being copied after this, the rest wait for the next run. */
const TIME_BUDGET_MS = 110_000;
const FILES_PER_RUN = 300;
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const SECRETS = ['GDRIVE_CLIENT_ID', 'GDRIVE_CLIENT_SECRET', 'GDRIVE_REFRESH_TOKEN', 'BACKUP_FOLDER_ID', 'BACKUP_PUBLIC_KEY'] as const;

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void } | undefined;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const env = (k: string) => Deno.env.get(k) ?? '';
const missing = () => SECRETS.filter((k) => !env(k));

let sql: postgres.Sql | null = null;
function db(): postgres.Sql {
  sql ??= postgres(env('SUPABASE_DB_URL'), { max: 1, prepare: false, idle_timeout: 30, connect_timeout: 10, onnotice: () => {} });
  return sql;
}

/** A reason the owner can read, without anything secret in it. */
function reason(e: unknown): string {
  if (e instanceof DriveError) {
    if (e.status === 400 || e.status === 401) return 'Google Drive sign-in no longer works: run the backup setup again (docs/backup.md)';
    if (e.reason === 'storageQuotaExceeded') return 'Google Drive is full';
    return e.message;
  }
  if (e instanceof postgres.PostgresError) return `database: ${e.code}`;
  return e instanceof Error ? e.message.slice(0, 200) : 'unknown error';
}

async function runBackup(household: string, trigger: 'cron' | 'manual', user: string | null) {
  const s = db();
  let run: string;
  try {
    run = (await s`select private.backup_claim(${household}, ${trigger}, ${user}) as id`)[0].id;
  } catch (e) {
    if (e instanceof postgres.PostgresError && e.code === 'GDBSY') return;
    throw e;
  }
  const started = Date.now();
  const result: Record<string, unknown> = { status: 'failed' };
  try {
    const gone = missing();
    if (gone.length) throw new Error(`not set up yet (missing ${gone.join(', ')}): run scripts/backup-setup.mjs (docs/backup.md)`);
    const publicKey = await importPublicKey(env('BACKUP_PUBLIC_KEY'));
    const drive = driveClient({ clientId: env('GDRIVE_CLIENT_ID'), clientSecret: env('GDRIVE_CLIENT_SECRET'), refreshToken: env('GDRIVE_REFRESH_TOKEN') });
    const folder = env('BACKUP_FOLDER_ID');

    // 1–3 · the rows
    const names = (await s`select b from private.backup_tables() b`).map((r) => r.b as string);
    const tables: Array<{ name: string; rows: number; data: string }> = [];
    let rows = 0;
    for (const name of names) {
      const [r] = await s`select row_count, data from private.backup_table(${household}, ${name})`;
      tables.push({ name, rows: Number(r.row_count), data: r.data as string });
      rows += Number(r.row_count);
    }
    const [meta] = await s`select private.backup_users(${household}) as users, private.backup_file_list(${household}) as files,
                                  public.schema_version() as schema_version`;
    const at = new Date();
    const bundle = await buildBundle(
      { created_at: at.toISOString(), household_id: household, schema_version: Number(meta.schema_version), fn_version: FN_VERSION },
      tables, meta.users as unknown[], meta.files as unknown[],
    );
    const locked = await encrypt(await gzip(new TextEncoder().encode(bundle.text)), publicKey, {
      kind: 'backup', created_at: at.toISOString(), household8: household.slice(0, 8), schema_version: Number(meta.schema_version),
    });
    const name = backupName(household, at);
    await drive.upload(folder, name, locked);
    Object.assign(result, { bytes: locked.length, tables: tables.length, rows, drive_name: name });

    const { keep, remove } = retention(await drive.list({ parent: folder }), household.slice(0, 8));
    for (const f of remove) await drive.remove(f.id);
    Object.assign(result, { kept: keep.length, removed: remove.length, status: 'ok' });

    // 4 · stored files not in Drive yet, while there is time
    let filesNew = 0;
    const pending = await s`select path, bytes from private.backup_files_pending(${household}, ${FILES_PER_RUN})`;
    if (pending.length) {
      const files = await drive.folder('files', folder);
      const storage = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } }).storage;
      for (const p of pending) {
        if (Date.now() - started > TIME_BUDGET_MS) break;
        if (Number(p.bytes ?? 0) > MAX_FILE_BYTES) continue;
        const { data, error } = await storage.from('household-files').download(p.path as string);
        if (error || !data) continue; // removed meanwhile: nothing to keep
        const bytes = new Uint8Array(await data.arrayBuffer());
        const fileName = `${await sha256(p.path as string)}.gbk`;
        const id = await drive.upload(files, fileName, await encrypt(bytes, publicKey, { kind: 'file' }));
        await s`select private.backup_file_done(${household}, ${p.path as string}, ${bytes.length}, ${id}, ${fileName})`;
        filesNew++;
      }
    }
    const [left] = await s`select private.backup_files_pending_count(${household}) as n`;
    Object.assign(result, { files_new: filesNew, files_pending: Number(left.n) });
  } catch (e) {
    result.error = reason(e);
  } finally {
    await s`select private.backup_finish(${run}, ${s.json(result as postgres.JSONValue)})`;
    console.log(JSON.stringify({
      fn: FN_VERSION, trigger, status: result.status, ms: Date.now() - started, bytes: result.bytes ?? null,
      tables: result.tables ?? null, rows: result.rows ?? null, files_new: result.files_new ?? null, files_pending: result.files_pending ?? null,
      ...(result.error ? { error: result.error } : {}),
    }));
  }
}

function background(work: Promise<unknown>) {
  const safe = work.catch((e) => console.log(JSON.stringify({ fn: FN_VERSION, error: reason(e) })));
  if (typeof EdgeRuntime !== 'undefined') EdgeRuntime.waitUntil(safe);
  return safe;
}

export async function handle(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method === 'GET') return json({ version: FN_VERSION, configured: missing().length === 0 });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  // Nightly: the cron token is checked inside the database (Vault), never compared or logged here.
  const cron = req.headers.get('X-Gedara-Cron');
  if (cron !== null) {
    if (!/^[0-9a-f]{64}$/.test(cron)) return json({ error: 'unauthorized' }, 401);
    try {
      await db()`select private.check_cron_token(${cron})`;
    } catch {
      return json({ error: 'unauthorized' }, 401);
    }
    const households = (await db()`select h from private.backup_households() h`).map((r) => r.h as string);
    background((async () => {
      for (const h of households) await runBackup(h, 'cron', null);
    })());
    return json({ started: households.length }, 202);
  }

  // "Back up now": the owner's own session decides (rpc_backup_request: owner, not twice in 2 minutes).
  const auth = req.headers.get('Authorization') ?? '';
  if (!/^Bearer [A-Za-z0-9._-]+$/.test(auth)) return json({ error: 'unauthorized' }, 401);
  let household = '';
  try {
    household = String((await req.json())?.household_id ?? '');
  } catch {
    // no body
  }
  if (!/^[0-9a-f-]{36}$/.test(household)) return json({ error: 'household_id' }, 400);
  const asUser = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), {
    auth: { persistSession: false }, global: { headers: { Authorization: auth } },
  });
  const { data: who } = await asUser.auth.getUser(auth.slice(7));
  if (!who?.user) return json({ error: 'unauthorized' }, 401);
  const { error } = await asUser.rpc('rpc_backup_request', { p_household: household });
  if (error) return json({ error: error.code === 'GDRTE' ? 'too_soon' : 'not_allowed' }, error.code === 'GDRTE' ? 429 : 403);
  background(runBackup(household, 'manual', who.user.id));
  return json({ started: 1 }, 202);
}

if (import.meta.main) Deno.serve(handle);
