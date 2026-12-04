-- Phase 13 · 117 — restore: switch triggers off with a plain SET
--
-- private.backup_restore_table (migration 116) switched triggers and foreign-key checks off for a
-- restore with set_config('session_replication_role', 'replica', true). On Supabase the postgres role
-- may change that setting only through a SET command (supautils), so set_config was refused
-- ("permission denied to set parameter", staging 2026-12-04) while `SET LOCAL ... = replica` is
-- allowed (checked on staging the same day: "replica as postgres"). Same function, the plain SET.
-- Making backups and the restore check never used it; only writing rows back did.

create or replace function private.backup_restore_table(p_table text, p_rows jsonb, p_check_only boolean)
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
  -- Until the end of this transaction (one restore call): triggers and foreign-key checks off.
  set local session_replication_role = replica;
  execute format('insert into public.%I (%s) overriding system value select %s from jsonb_populate_recordset(null::public.%I, $1)',
                 p_table, v_cols, v_cols, p_table) using p_rows;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

revoke execute on function private.backup_restore_table(text, jsonb, boolean) from public, anon, authenticated;

update public.app_meta set value = '117' where key = 'schema_version';
