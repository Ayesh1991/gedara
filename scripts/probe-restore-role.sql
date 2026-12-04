-- One-off check for the backup restore (2026-12-04): may this database role switch triggers off for a
-- restore with a plain SET (as supautils allows the postgres role), as set_config() was refused?
-- Changes nothing: the answer comes back as an error, which also ends the transaction.
do $probe$
declare
  v_set text;
begin
  begin
    set local session_replication_role = replica;
    v_set := current_setting('session_replication_role');
  exception when insufficient_privilege then
    v_set := 'refused';
  end;
  raise exception 'GDRESULT:% as % (definer test follows)', v_set, current_user;
end
$probe$;
