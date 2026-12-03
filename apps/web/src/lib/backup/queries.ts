// Automatic backup (Phase 13) as the app sees it: the owner's switch, the recent runs and how many
// stored files are already in Drive (RLS: the owner only), plus "Back up now" (the backup-run Edge
// Function, which checks the owner again with their own session).
import { queryOptions } from '@tanstack/react-query';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '../supabase';

export interface BackupRun {
  id: string;
  trigger: 'cron' | 'manual';
  status: 'running' | 'ok' | 'failed';
  started_at: string;
  finished_at: string | null;
  bytes: number | null;
  tables: number | null;
  rows: number | null;
  files_new: number;
  files_pending: number;
  error: string | null;
}

export interface BackupStatus {
  /** null = never switched on or off (the owner hasn't set it up yet). */
  enabled: boolean | null;
  runs: BackupRun[];
  filesInDrive: number;
  lastOk: BackupRun | null;
}

export const backupKey = (householdId: string) => ['backup', householdId] as const;

export const backupStatusQuery = (householdId: string) =>
  queryOptions({
    queryKey: backupKey(householdId),
    queryFn: async (): Promise<BackupStatus> => {
      const [setting, runs, files, lastOk] = await Promise.all([
        supabase.from('backup_setting').select('enabled').eq('household_id', householdId).maybeSingle(),
        supabase
          .from('backup_run')
          .select('id, trigger, status, started_at, finished_at, bytes, tables, rows, files_new, files_pending, error')
          .eq('household_id', householdId)
          .order('started_at', { ascending: false })
          .limit(14),
        supabase.from('backup_file').select('path', { count: 'exact', head: true }).eq('household_id', householdId),
        supabase
          .from('backup_run')
          .select('id, trigger, status, started_at, finished_at, bytes, tables, rows, files_new, files_pending, error')
          .eq('household_id', householdId)
          .eq('status', 'ok')
          .order('started_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      for (const r of [setting, runs, files, lastOk]) if (r.error) throw r.error;
      return {
        enabled: setting.data?.enabled ?? null,
        runs: (runs.data ?? []) as BackupRun[],
        filesInDrive: files.count ?? 0,
        lastOk: (lastOk.data as BackupRun | null) ?? null,
      };
    },
    staleTime: 30 * 1000,
  });

/** Is the server side set up (the Drive sign-in and the public key stored)? */
export const backupConfiguredQuery = queryOptions({
  queryKey: ['backup-configured'],
  queryFn: async (): Promise<{ configured: boolean; version: string }> => {
    const { data, error } = await supabase.functions.invoke('backup-run', { method: 'GET' });
    if (error) throw error;
    return data as { configured: boolean; version: string };
  },
  staleTime: 10 * 60 * 1000,
  retry: 0,
});

export async function setBackupEnabled(householdId: string, enabled: boolean) {
  const { error } = await supabase.rpc('rpc_backup_setting', { p_household: householdId, p_enabled: enabled });
  if (error) throw error;
}

/** "Back up now". The answer comes at once; the backup itself takes about a minute. */
export async function startBackup(householdId: string): Promise<'started' | 'too_soon' | 'not_allowed' | 'failed'> {
  const { error } = await supabase.functions.invoke('backup-run', { body: { household_id: householdId } });
  if (!error) return 'started';
  if (error instanceof FunctionsHttpError) {
    const status = error.context instanceof Response ? error.context.status : 0;
    if (status === 429) return 'too_soon';
    if (status === 401 || status === 403) return 'not_allowed';
  }
  return 'failed';
}

/** The next nightly run: 21:00 UTC (02:30 in Colombo). */
export function nextNightly(now: Date = new Date()): Date {
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 21, 0, 0));
  if (next.getTime() <= now.getTime()) next.setUTCDate(next.getUTCDate() + 1);
  return next;
}
