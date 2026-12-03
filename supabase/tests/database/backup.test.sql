-- Phase 13 (migration 116): automatic backup.
-- * what is copied: every household table but no secrets, only this household's rows
-- * only the owner sees backups; nobody writes the backup tables from the app; the settings and
--   "Back up now" are owner-only, "Back up now" at most every 2 minutes; one run at a time
-- * attention: backup_failed when the automatic backup failed or is old; the manual reminder only
--   while automatic backup is off
-- * restore: rows read back as their table's rows (check), and a delete + restore is identical
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(33);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000d1101', 'bk-owner@test.local'),
  ('00000000-0000-0000-0000-0000000d1102', 'bk-member@test.local'),
  ('00000000-0000-0000-0000-0000000d1201', 'bk-owner-b@test.local');
insert into household (id, name) values
  ('00000000-0000-0000-0000-0000000d11aa', 'Backup A'),
  ('00000000-0000-0000-0000-0000000d12bb', 'Backup B');
insert into household_member (household_id, user_id, role) values
  ('00000000-0000-0000-0000-0000000d11aa', '00000000-0000-0000-0000-0000000d1101', 'owner'),
  ('00000000-0000-0000-0000-0000000d11aa', '00000000-0000-0000-0000-0000000d1102', 'member'),
  ('00000000-0000-0000-0000-0000000d12bb', '00000000-0000-0000-0000-0000000d1201', 'owner');
insert into account (id, household_id, name, kind, opening_balance, opening_on) values
  ('00000000-0000-0000-0000-0000000d11a1', '00000000-0000-0000-0000-0000000d11aa', 'Cash A', 'cash', 1234.50, '2026-01-01'),
  ('00000000-0000-0000-0000-0000000d11a2', '00000000-0000-0000-0000-0000000d11aa', 'BOC A', 'bank', 99.99, '2026-01-01'),
  ('00000000-0000-0000-0000-0000000d12b1', '00000000-0000-0000-0000-0000000d12bb', 'Secret B account', 'cash', 5, '2026-01-01');
insert into merchant (household_id, name) values ('00000000-0000-0000-0000-0000000d11aa', 'Cargills  Food City');

-- ── What is copied ────────────────────────────────────────────────────────────
select ok((select bool_and(t in (select * from private.backup_tables()))
             from unnest(array['household', 'money_transaction', 'transaction_line', 'stock_movement', 'quick_entry', 'location', 'asset']) t),
  'the ledger, stock, quick entries, places and things are copied');
select ok(not exists (select 1 from private.backup_tables() b
                       where b in ('scanner_token', 'device_token', 'sms_device', 'home_token', 'media_token', 'push_subscription',
                                   'device_pairing', 'backup_run', 'backup_file', 'backup_setting', 'app_meta')),
  'no device keys, push endpoints or backup bookkeeping');
select is((select row_count from private.backup_table('00000000-0000-0000-0000-0000000d11aa', 'account')), 2::bigint, 'two of A''s accounts');
select ok((select data from private.backup_table('00000000-0000-0000-0000-0000000d11aa', 'account')) like '%Cash A%'
      and (select data from private.backup_table('00000000-0000-0000-0000-0000000d11aa', 'account')) not like '%Secret B%',
  'only A''s rows, never B''s');
select ok(position(E'\n' in (select data from private.backup_table('00000000-0000-0000-0000-0000000d11aa', 'account'))) = 0,
  'each table comes on one line');
select is((select row_count from private.backup_table('00000000-0000-0000-0000-0000000d11aa', 'household')), 1::bigint, 'the household itself');
select throws_ok($$select * from private.backup_table('00000000-0000-0000-0000-0000000d11aa', 'scanner_token')$$, '23514', null,
  'a secret table can''t be read through the backup');
insert into storage.objects (bucket_id, name, metadata) values
  ('household-files', '00000000-0000-0000-0000-0000000d11aa/asset/x/photo.webp', '{"size": 10}'),
  ('household-files', '00000000-0000-0000-0000-0000000d12bb/asset/y/photo.webp', '{"size": 10}');
select is((select f ->> 'name' from jsonb_array_elements(private.backup_file_list('00000000-0000-0000-0000-0000000d11aa')) f),
  encode(sha256(convert_to('00000000-0000-0000-0000-0000000d11aa/asset/x/photo.webp', 'UTF8')), 'hex') || '.gbk',
  'one stored file listed, named by the SHA-256 of its path (B''s file is not)');
select is((select count(*)::int from private.backup_files_pending('00000000-0000-0000-0000-0000000d11aa', 100)), 1, 'it waits to be copied');
do $$ begin
  perform private.backup_file_done('00000000-0000-0000-0000-0000000d11aa', '00000000-0000-0000-0000-0000000d11aa/asset/x/photo.webp', 10,
    'drivefile0000001', encode(sha256(convert_to('00000000-0000-0000-0000-0000000d11aa/asset/x/photo.webp', 'UTF8')), 'hex') || '.gbk');
end $$;
select is(private.backup_files_pending_count('00000000-0000-0000-0000-0000000d11aa'), 0, 'copied once, not again');

-- ── Runs ──────────────────────────────────────────────────────────────────────
create temp table t_run (k text primary key, id uuid) on commit drop;
insert into t_run values ('a', private.backup_claim('00000000-0000-0000-0000-0000000d11aa', 'cron', null));
select throws_ok($$select private.backup_claim('00000000-0000-0000-0000-0000000d11aa', 'manual', null)$$, 'GDBSY', null,
  'one run at a time');
select lives_ok($$select private.backup_finish((select id from t_run where k = 'a'), '{"status":"ok","bytes":9000,"tables":75,"rows":126,"files_new":1}')$$,
  'the run finishes');
select is((select status || ' ' || bytes || ' ' || rows from backup_run where id = (select id from t_run where k = 'a')), 'ok 9000 126', 'recorded as ok');
update backup_run set status = 'running', started_at = now() - interval '1 hour', finished_at = null where id = (select id from t_run where k = 'a');
insert into t_run values ('b', private.backup_claim('00000000-0000-0000-0000-0000000d11aa', 'cron', null));
select is((select error from backup_run where id = (select id from t_run where k = 'a')), 'interrupted', 'a run stuck for an hour is marked interrupted');
do $$ begin
  perform private.backup_finish((select id from t_run where k = 'b'), '{"status":"failed","error":"Google Drive is full"}');
end $$;
-- (in one test transaction now() never moves: give each run its own time, as separate nights would)
update backup_run set started_at = now() - interval '30 minutes' where id = (select id from t_run where k = 'b');

-- ── Attention ─────────────────────────────────────────────────────────────────
insert into export_run (household_id) values ('00000000-0000-0000-0000-0000000d12bb');
select ok(exists (select 1 from private.attention_items('00000000-0000-0000-0000-0000000d11aa') where kind = 'backup_due'),
  'automatic backup off: the monthly reminder to export');
insert into backup_setting (household_id) values ('00000000-0000-0000-0000-0000000d11aa');
select is((select string_agg(kind, ',') from private.attention_items('00000000-0000-0000-0000-0000000d11aa') where kind like 'backup%'),
  'backup_failed', 'on, and the last run failed: backup_failed, and no export reminder');
select is((select extra ->> 'error' from private.attention_items('00000000-0000-0000-0000-0000000d11aa') where kind = 'backup_failed'),
  'Google Drive is full', 'with the reason');
insert into t_run values ('c', private.backup_claim('00000000-0000-0000-0000-0000000d11aa', 'cron', null));
do $$ begin
  perform private.backup_finish((select id from t_run where k = 'c'), '{"status":"ok"}');
end $$;
select is((select count(*)::int from private.attention_items('00000000-0000-0000-0000-0000000d11aa') where kind like 'backup%'), 0,
  'a good backup last night: nothing to say');
update backup_run set finished_at = now() - interval '4 days' where id = (select id from t_run where k = 'c');
select is((select count(*)::int from private.attention_items('00000000-0000-0000-0000-0000000d11aa') where kind = 'backup_failed'), 1,
  'no good backup for 4 days: backup_failed');

-- ── Restore ───────────────────────────────────────────────────────────────────
create temp table t_copy (data jsonb, sum text) on commit drop;
insert into t_copy select data::jsonb, (select md5(string_agg(to_jsonb(a)::text, '|' order by a.id)) from account a where a.household_id = '00000000-0000-0000-0000-0000000d11aa')
  from private.backup_table('00000000-0000-0000-0000-0000000d11aa', 'account');
select is(private.backup_restore_table('account', (select data from t_copy), true), 2::bigint, 'check: both rows read as account rows');
select throws_ok($$select private.backup_restore_table('account', '[{"id":"x"}]', true)$$, '22P02', null, 'a row that isn''t an account row is refused');
select throws_ok($$select private.backup_restore_table('scanner_token', '[]', true)$$, '23514', null, 'only backed-up tables');
do $$ begin
  perform set_config('session_replication_role', 'replica', true);
  delete from public.account where household_id = '00000000-0000-0000-0000-0000000d11aa';
  perform set_config('session_replication_role', 'origin', true);
end $$;
select is(private.backup_restore_table('account', (select data from t_copy), false), 2::bigint, 'restore: two rows back');
do $$ begin perform set_config('session_replication_role', 'origin', true); end $$;
select is((select md5(string_agg(to_jsonb(a)::text, '|' order by a.id)) from account a where a.household_id = '00000000-0000-0000-0000-0000000d11aa'),
  (select sum from t_copy), 'identical to before (1234.50 stays 1234.50)');
select is((select name_norm from merchant where household_id = '00000000-0000-0000-0000-0000000d11aa'), 'cargills food city',
  'generated columns are computed, not copied');
select ok(private.backup_restore_finish() >= 6, 'counters of numbered tables moved on');

-- A manual run a moment ago (for the 2-minute rule below)
insert into t_run values ('m', private.backup_claim('00000000-0000-0000-0000-0000000d11aa', 'manual', '00000000-0000-0000-0000-0000000d1101'));

-- ── Who sees and does what ────────────────────────────────────────────────────
set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000d1101","role":"authenticated"}';
select is((select count(*)::int from backup_run), 4, 'the owner sees the runs');
select throws_ok($$insert into backup_run (household_id, trigger) values ('00000000-0000-0000-0000-0000000d11aa', 'manual')$$, '42501', null,
  'runs are recorded by the function only');
select lives_ok($$select rpc_backup_setting('00000000-0000-0000-0000-0000000d11aa', false)$$, 'the owner switches it off');
select throws_ok($$select rpc_backup_request('00000000-0000-0000-0000-0000000d11aa')$$, 'GDRTE', null, 'not again within 2 minutes') ;

set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000d1102","role":"authenticated"}';
select is((select count(*)::int from backup_run) + (select count(*)::int from backup_file) + (select count(*)::int from backup_setting), 0,
  'another member sees nothing of the backups');
select throws_ok($$select rpc_backup_request('00000000-0000-0000-0000-0000000d11aa')$$, '42501', null, 'and can''t start one');

set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-0000000d1201","role":"authenticated"}';
select throws_ok($$select rpc_backup_setting('00000000-0000-0000-0000-0000000d11aa', true)$$, '42501', null,
  'another household can''t switch A''s backup');

select * from finish();
rollback;
