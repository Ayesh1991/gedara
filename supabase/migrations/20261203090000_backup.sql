-- Phase 13 · 116 — automatic backup (Didula's choices 2026-12-03: Google Drive, encrypted, nightly,
-- a restore check on staging)
--
-- Every night at 02:30 Colombo the backup-run Edge Function copies the household's rows (every
-- table that has a household, minus device keys and other secrets) and its new photos / receipts /
-- manuals into a "Gedara backups" folder in the owner's Google Drive, encrypted so that only the
-- owner's passphrase opens them. This migration holds the database side:
--   backup_setting   on/off per household (owner)
--   backup_run       one row per run: when, how big, how many rows and files, ok / failed and why
--   backup_file      which stored files are already in Drive (photos go once, not every night)
--   private.backup_* what the function reads and records over its direct Postgres connection, and
--                    what the restore script calls to check or put rows back (row types checked by
--                    Postgres itself: jsonb_populate_recordset)
--   gedara-backup    the nightly pg_cron job (21:00 UTC = 02:30 Colombo)
--   attention        backup_failed when the automatic backup failed or is older than 3 days; the
--                    monthly "time for a backup" reminder stays only while automatic backup is off
-- The backup tables are the owner's: other members and other households can't read them, and no
-- client writes them directly.

create table public.backup_setting (
  household_id uuid primary key references public.household (id) on delete cascade,
  enabled      boolean not null default true,
  updated_by   uuid default auth.uid() references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index backup_setting_updated_by_idx on public.backup_setting (updated_by);

create trigger backup_setting_updated_at
  before update on public.backup_setting
  for each row execute function private.set_updated_at();

create table public.backup_run (
  id             uuid primary key default gen_random_uuid(),
  household_id   uuid not null references public.household (id) on delete cascade,
  trigger        text not null check (trigger in ('cron', 'manual')),
  status         text not null default 'running' check (status in ('running', 'ok', 'failed')),
  started_at     timestamptz not null default now(),
  finished_at    timestamptz,
  schema_version integer,
  bytes          bigint check (bytes >= 0),
  tables         integer check (tables >= 0),
  rows           bigint check (rows >= 0),
  files_new      integer not null default 0 check (files_new >= 0),
  files_pending  integer not null default 0 check (files_pending >= 0),
  drive_name     text check (length(drive_name) <= 120),
  kept           integer check (kept >= 0),
  removed        integer check (removed >= 0),
  error          text check (length(error) <= 500),
  requested_by   uuid references auth.users (id) on delete set null
);

create index backup_run_household_idx on public.backup_run (household_id, started_at desc);
create index backup_run_requested_by_idx on public.backup_run (requested_by);

create table public.backup_file (
  household_id  uuid not null references public.household (id) on delete cascade,
  path          text not null check (length(path) between 1 and 1024),
  bytes         bigint check (bytes >= 0),
  drive_file_id text not null check (drive_file_id ~ '^[A-Za-z0-9_-]{10,200}$'),
  drive_name    text not null check (drive_name ~ '^[a-z0-9]{64}\.gbk$'),
  backed_up_at  timestamptz not null default now(),
  primary key (household_id, path)
);

-- ── RLS: the owner reads; nobody writes from the app ──────────────────────────
alter table public.backup_setting enable row level security;
alter table public.backup_run enable row level security;
alter table public.backup_file enable row level security;

revoke all on table public.backup_setting from anon, authenticated;
revoke all on table public.backup_run from anon, authenticated;
revoke all on table public.backup_file from anon, authenticated;
grant select on table public.backup_setting, public.backup_run, public.backup_file to authenticated;

create policy backup_setting_select on public.backup_setting for select to authenticated
  using (private.is_owner(household_id));
create policy backup_run_select on public.backup_run for select to authenticated
  using (private.is_owner(household_id));
create policy backup_file_select on public.backup_file for select to authenticated
  using (private.is_owner(household_id));

-- ── Owner actions from the app ────────────────────────────────────────────────

-- Switch automatic backup on or off (the row is made on first use).
create function public.rpc_backup_setting(p_household uuid, p_enabled boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_household is null or not private.is_owner(p_household) or p_enabled is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  insert into public.backup_setting (household_id, enabled, updated_by)
  values (p_household, p_enabled, auth.uid())
  on conflict (household_id) do update set enabled = excluded.enabled, updated_by = excluded.updated_by;
end;
$$;

-- "Back up now": the function asks this with the owner's own session before it starts a manual run.
-- At most one manual run every 2 minutes (a double tap, a stuck button).
create function public.rpc_backup_request(p_household uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_household is null or not private.is_owner(p_household) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if exists (select 1 from public.backup_run r
              where r.household_id = p_household and r.trigger = 'manual' and r.started_at > now() - interval '2 minutes') then
    raise exception 'a backup was started a moment ago' using errcode = 'GDRTE';
  end if;
  return true;
end;
$$;

revoke execute on function public.rpc_backup_setting(uuid, boolean) from public, anon;
revoke execute on function public.rpc_backup_request(uuid) from public, anon;
grant execute on function public.rpc_backup_setting(uuid, boolean) to authenticated;
grant execute on function public.rpc_backup_request(uuid) to authenticated;

-- ── What the backup copies ────────────────────────────────────────────────────
-- Every base table in public with a household_id, plus household itself. Not copied: device and
-- phone keys, push endpoints, pairings and other secrets (the same as Settings › Export leaves out),
-- the backup's own bookkeeping, and build metadata. A table added by a later migration is copied
-- by itself; a new secret table must be added to this list.
create function private.backup_tables()
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select t.table_name::text
    from information_schema.tables t
   where t.table_schema = 'public' and t.table_type = 'BASE TABLE'
     and (t.table_name = 'household'
          or exists (select 1 from information_schema.columns c
                      where c.table_schema = 'public' and c.table_name = t.table_name and c.column_name = 'household_id'))
     and t.table_name not in ('sms_device', 'push_subscription', 'push_run', 'device_token', 'media_token',
                              'device_pairing', 'device_pair_attempt', 'media_inbox_trash', 'home_token',
                              'scanner_token', 'backup_setting', 'backup_run', 'backup_file', 'app_meta')
   order by 1;
$$;

-- One table's rows for one household, as JSON text on ONE line (Postgres writes it; the function never
-- parses it). json_agg puts a line break between rows; line breaks inside values are always written
-- as \n, so taking out the raw ones changes nothing else.
create function private.backup_table(p_household uuid, p_table text)
returns table (row_count bigint, data text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_table is null or not exists (select 1 from private.backup_tables() b where b = p_table) then
    raise exception 'not a backed-up table: %', p_table using errcode = '23514';
  end if;
  return query execute format(
    'select count(*), coalesce(replace(json_agg(t)::text, E''\n'', ''''), ''[]'') from public.%I t where %s = $1',
    p_table, case when p_table = 'household' then 'id' else 'household_id' end)
    using p_household;
end;
$$;

-- The household's people (to recreate their sign-ins with the same ids in a disaster restore).
create function private.backup_users(p_household uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'email', u.email, 'created_at', u.created_at) order by u.email), '[]')
    from auth.users u
   where exists (select 1 from public.household_member m where m.household_id = p_household and m.user_id = u.id);
$$;

-- Stored files not in Drive yet (oldest first). Files live under '<household>/…' in household-files.
create function private.backup_files_pending(p_household uuid, p_limit integer)
returns table (path text, bytes bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select o.name::text, nullif(o.metadata ->> 'size', '')::bigint
    from storage.objects o
   where o.bucket_id = 'household-files' and o.name like p_household::text || '/%'
     and not exists (select 1 from public.backup_file f where f.household_id = p_household and f.path = o.name)
   order by o.created_at, o.name
   limit greatest(least(p_limit, 1000), 0);
$$;

create function private.backup_files_pending_count(p_household uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
    from storage.objects o
   where o.bucket_id = 'household-files' and o.name like p_household::text || '/%'
     and not exists (select 1 from public.backup_file f where f.household_id = p_household and f.path = o.name);
$$;

create function private.backup_file_done(p_household uuid, p_path text, p_bytes bigint, p_drive_id text, p_drive_name text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.backup_file (household_id, path, bytes, drive_file_id, drive_name)
  values (p_household, p_path, p_bytes, p_drive_id, p_drive_name)
  on conflict (household_id, path) do update
    set bytes = excluded.bytes, drive_file_id = excluded.drive_file_id, drive_name = excluded.drive_name, backed_up_at = now();
$$;

-- Every stored file of the household with the name its locked copy has (or will have) in Drive's
-- files/ folder: SHA-256 of the path. Listed in every backup, so a restore can find each copy even
-- for files the run copies after the rows (or the next night).
create function private.backup_file_list(p_household uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'path', o.name,
           'name', encode(sha256(convert_to(o.name, 'UTF8')), 'hex') || '.gbk',
           'bytes', nullif(o.metadata ->> 'size', '')::bigint,
           'in_drive', exists (select 1 from public.backup_file f where f.household_id = p_household and f.path = o.name))
         order by o.name), '[]')
    from storage.objects o
   where o.bucket_id = 'household-files' and o.name like p_household::text || '/%';
$$;

-- ── Runs ──────────────────────────────────────────────────────────────────────

-- Households the nightly run backs up.
create function private.backup_households()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select s.household_id from public.backup_setting s where s.enabled order by s.created_at;
$$;

-- Start a run. One at a time per household: a run younger than 15 minutes blocks (GDBSY); an
-- older one that never finished is marked failed ("interrupted").
create function private.backup_claim(p_household uuid, p_trigger text, p_user uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('backup:' || p_household::text, 0));
  if exists (select 1 from public.backup_run r
              where r.household_id = p_household and r.status = 'running' and r.started_at > now() - interval '15 minutes') then
    raise exception 'a backup is already running' using errcode = 'GDBSY';
  end if;
  update public.backup_run r set status = 'failed', finished_at = now(), error = 'interrupted'
   where r.household_id = p_household and r.status = 'running';
  insert into public.backup_run (household_id, trigger, requested_by, schema_version)
  values (p_household, p_trigger, p_user, public.schema_version())
  returning id into v_id;
  return v_id;
end;
$$;

-- Finish a run: p = { status: ok|failed, bytes, tables, rows, files_new, files_pending, drive_name,
-- kept, removed, error }
create function private.backup_finish(p_run uuid, p jsonb)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.backup_run r set
    status        = case when p ->> 'status' = 'ok' then 'ok' else 'failed' end,
    finished_at   = now(),
    bytes         = (p ->> 'bytes')::bigint,
    tables        = (p ->> 'tables')::integer,
    rows          = (p ->> 'rows')::bigint,
    files_new     = coalesce((p ->> 'files_new')::integer, 0),
    files_pending = coalesce((p ->> 'files_pending')::integer, 0),
    drive_name    = left(p ->> 'drive_name', 120),
    kept          = (p ->> 'kept')::integer,
    removed       = (p ->> 'removed')::integer,
    error         = left(p ->> 'error', 500)
   where r.id = p_run and r.status = 'running';
$$;

-- ── Restore (the restore script calls these as the database owner) ────────────
-- Rows from a backup into one table. p_check_only: only parse them as that table's rows (types,
-- lengths) and count them — nothing is written (the restore check on staging). Otherwise they are
-- inserted with triggers and foreign-key checks off (a restore puts back a consistent copy; the
-- triggers would book stock or activity a second time); generated columns are left to Postgres.
create function private.backup_restore_table(p_table text, p_rows jsonb, p_check_only boolean)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cols text;
  v_n    bigint;
begin
  if p_table is null or not exists (select 1 from private.backup_tables() b where b = p_table) then
    raise exception 'not a backed-up table: %', p_table using errcode = '23514';
  end if;
  if jsonb_typeof(p_rows) is distinct from 'array' then
    raise exception 'rows must be an array' using errcode = '23514';
  end if;
  if p_check_only then
    execute format('select count(*) from jsonb_populate_recordset(null::public.%I, $1)', p_table) into v_n using p_rows;
    return v_n;
  end if;
  select string_agg(format('%I', c.column_name), ', ' order by c.ordinal_position) into v_cols
    from information_schema.columns c
   where c.table_schema = 'public' and c.table_name = p_table and c.is_generated = 'NEVER';
  perform set_config('session_replication_role', 'replica', true);
  execute format('insert into public.%I (%s) overriding system value select %s from jsonb_populate_recordset(null::public.%I, $1)',
                 p_table, v_cols, v_cols, p_table) using p_rows;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

-- After a restore: identity counters continue after the highest restored number.
create function private.backup_restore_finish()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_n integer := 0;
begin
  for r in
    select c.table_name, c.column_name from information_schema.columns c
     where c.table_schema = 'public' and c.is_identity = 'YES'
  loop
    execute format('select setval(pg_get_serial_sequence(%L, %L), greatest(coalesce((select max(%I) from public.%I), 0), 1))',
                   'public.' || r.table_name, r.column_name, r.column_name, r.table_name);
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;

revoke execute on function private.backup_tables() from public, anon, authenticated;
revoke execute on function private.backup_table(uuid, text) from public, anon, authenticated;
revoke execute on function private.backup_users(uuid) from public, anon, authenticated;
revoke execute on function private.backup_files_pending(uuid, integer) from public, anon, authenticated;
revoke execute on function private.backup_files_pending_count(uuid) from public, anon, authenticated;
revoke execute on function private.backup_file_done(uuid, text, bigint, text, text) from public, anon, authenticated;
revoke execute on function private.backup_file_list(uuid) from public, anon, authenticated;
revoke execute on function private.backup_households() from public, anon, authenticated;
revoke execute on function private.backup_claim(uuid, text, uuid) from public, anon, authenticated;
revoke execute on function private.backup_finish(uuid, jsonb) from public, anon, authenticated;
revoke execute on function private.backup_restore_table(text, jsonb, boolean) from public, anon, authenticated;
revoke execute on function private.backup_restore_finish() from public, anon, authenticated;

-- ── Nightly job ───────────────────────────────────────────────────────────────
create function private.run_backup()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url   text;
  v_token text := private.cron_token();
begin
  select s.decrypted_secret into v_url from vault.decrypted_secrets s where s.name = 'project_url';
  if v_url is null or v_token is null then
    raise notice 'backup skipped: Vault secret project_url (or the cron token) is missing';
    return null;
  end if;
  if not exists (select 1 from private.backup_households()) then
    return null;
  end if;
  return net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/backup-run',
    headers := jsonb_build_object('Content-Type', 'application/json', 'X-Gedara-Cron', v_token),
    body := jsonb_build_object('run', 'nightly'),
    timeout_milliseconds := 5000);
end;
$$;

revoke execute on function private.run_backup() from public, anon, authenticated;

select cron.schedule('gedara-backup', '0 21 * * *', 'select private.run_backup()');

-- ── Attention: backup_failed; the manual reminder only while automatic backup is off ──
alter function private.attention_items(uuid) rename to attention_items_v115;
revoke execute on function private.attention_items_v115(uuid) from public, anon, authenticated;

create function private.attention_items(p_household uuid)
returns table (item_key text, kind text, severity text, entity_type text, entity_id uuid, title text,
               due_on date, days_left integer, amount numeric, qty numeric, unit text, extra jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  with auto as (
    select s.enabled, s.created_at,
           (select max(r.finished_at) from public.backup_run r
             where r.household_id = s.household_id and r.status = 'ok') as last_ok,
           (select r.error from public.backup_run r
             where r.household_id = s.household_id and r.status <> 'running'
             order by r.started_at desc limit 1) as last_error,
           (select r.status from public.backup_run r
             where r.household_id = s.household_id and r.status <> 'running'
             order by r.started_at desc limit 1) as last_status
      from public.backup_setting s
     where s.household_id = p_household and s.enabled
  )
  select i.* from private.attention_items_v115(p_household) i
   where not (i.kind = 'backup_due' and exists (select 1 from auto))
  union all
  -- The automatic backup failed last time, or has not worked for 3 days (a day's grace after switching on)
  select 'backup_failed:' || coalesce(to_char(a.last_ok, 'YYYY-MM-DD"T"HH24'), 'never') || ':' || coalesce(a.last_status, 'none'),
         'backup_failed', 'amber', 'backup', null, null, null, null, null, null, null,
         jsonb_build_object('last_ok', a.last_ok, 'error', a.last_error)
    from auto a
   where a.last_status = 'failed'
      or (a.last_ok is null and a.created_at < now() - interval '1 day')
      or a.last_ok < now() - interval '3 days';
$$;

revoke execute on function private.attention_items(uuid) from public, anon, authenticated;

update public.app_meta set value = '116' where key = 'schema_version';
