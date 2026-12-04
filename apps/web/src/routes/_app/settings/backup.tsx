import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';
import { ChevronLeft, CloudUpload, KeyRound, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Toggle } from '@/components/ui/toggle';
import { backupConfiguredQuery, backupKey, backupStatusQuery, nextNightly, setBackupEnabled, startBackup, type BackupRun } from '@/lib/backup/queries';
import { formatBytes } from '@/lib/fileTypes';
import { attentionKey } from '@/lib/insights/queries';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/_app/settings/backup')({
  component: BackupPage,
});

/** Settings › Backup (Phase 13): the automatic, encrypted nightly backup to the owner's Google Drive. */
function BackupPage() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { membership } = Route.useRouteContext();
  const { id: householdId, locale, timezone } = membership.household;
  const isOwner = membership.role === 'owner';
  const status = useQuery({ ...backupStatusQuery(householdId), enabled: isOwner });
  const configured = useQuery({ ...backupConfiguredQuery, enabled: isOwner });
  const [busy, setBusy] = useState(false);
  const [checkAt, setCheckAt] = useState<number[]>([]);

  // After "Back up now": look again twice (a backup takes about a minute) — no polling.
  useEffect(() => {
    if (!checkAt.length) return;
    const ids = checkAt.map((ms) => window.setTimeout(() => void qc.invalidateQueries({ queryKey: backupKey(householdId) }), ms));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [checkAt, qc, householdId]);

  const when = (iso: string) =>
    new Intl.DateTimeFormat(locale, { timeZone: timezone, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const short = (iso: string) =>
    new Intl.DateTimeFormat(locale, { timeZone: timezone, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso));
  const s = status.data;
  const on = s?.enabled === true;
  const last = s?.lastOk ?? null;
  const latest = s?.runs[0] ?? null;
  // A run that has been "running" for 15 minutes never finished (the next run marks it interrupted).
  const running = latest?.status === 'running' && status.dataUpdatedAt - Date.parse(latest.started_at) < 15 * 60_000;

  async function toggle(v: boolean) {
    setBusy(true);
    try {
      await setBackupEnabled(householdId, v);
      await Promise.all([qc.invalidateQueries({ queryKey: backupKey(householdId) }), qc.invalidateQueries({ queryKey: attentionKey(householdId) })]);
    } catch {
      toast.error(t('backup.failedSave'));
    } finally {
      setBusy(false);
    }
  }

  async function now() {
    setBusy(true);
    const r = await startBackup(householdId);
    setBusy(false);
    if (r === 'started') {
      toast.success(t('backup.started'));
      setCheckAt([5_000, 45_000, 100_000]);
      void qc.invalidateQueries({ queryKey: backupKey(householdId) });
    } else toast.error(t(`backup.start.${r}`));
  }

  return (
    <div className="flex flex-col gap-5">
      <Link to="/settings" className="flex items-center gap-1 self-start text-[14px] text-muted hover:text-text">
        <ChevronLeft className="h-4 w-4" aria-hidden />
        {t('nav.settings')}
      </Link>
      <div>
        <h1 className="font-display text-[30px] font-semibold tracking-tight">{t('backup.title')}</h1>
        <p className="mt-1 text-[14.5px] text-muted">{t('backup.intro')}</p>
      </div>

      {!isOwner ? (
        <Card className="text-[14px] text-muted">{t('backup.ownerOnly')}</Card>
      ) : (
        <>
          {configured.data && !configured.data.configured && (
            <Card className="flex gap-3 border-caution/40" data-testid="backup-not-set-up">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-caution" aria-hidden />
              <div className="text-[14px]">
                <div className="font-semibold">{t('backup.notSetUp')}</div>
                <p className="mt-1 text-muted">{t('backup.notSetUpHint')}</p>
              </div>
            </Card>
          )}

          <Card className="flex flex-col gap-4" data-testid="backup-status">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <div className="font-display text-[17px] font-semibold">{t('backup.automatic')}</div>
                <div className="text-[13px] text-muted">{t('backup.automaticHint')}</div>
              </div>
              <Toggle on={on} disabled={busy || !s} label={t('backup.automatic')} onChange={(v) => void toggle(v)} />
            </div>

            <div className="flex flex-col gap-1.5 text-[14px]">
              <div className="flex items-center gap-2">
                <ShieldCheck className={cn('h-4 w-4 shrink-0', last ? 'text-teal' : 'text-faint')} aria-hidden />
                <span data-testid="backup-last">
                  {last
                    ? t('backup.last', {
                        when: when(last.finished_at ?? last.started_at),
                        size: formatBytes(last.bytes, locale),
                        rows: (last.rows ?? 0).toLocaleString(locale),
                        tables: last.tables ?? 0,
                      })
                    : t('backup.never')}
                </span>
              </div>
              <div className="pl-6 text-muted">
                {t('backup.files', { count: s?.filesInDrive ?? 0 })}
                {latest && latest.files_pending > 0 ? ` · ${t('backup.filesPending', { count: latest.files_pending })}` : ''}
              </div>
              {on && <div className="pl-6 text-muted">{t('backup.next', { when: when(nextNightly().toISOString()) })}</div>}
              {latest?.status === 'failed' && (
                <div className="flex items-start gap-2 text-caution" data-testid="backup-error">
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <span>{t('backup.lastFailed', { error: latest.error ?? '?' })}</span>
                </div>
              )}
            </div>

            <Button variant="primary" className="self-start" disabled={busy || running || configured.data?.configured === false} onClick={() => void now()} data-testid="backup-now">
              <CloudUpload className="h-4 w-4" aria-hidden />
              {running ? t('backup.running') : t('backup.now')}
            </Button>
          </Card>

          {s && s.runs.length > 0 && (
            <Card className="flex flex-col gap-2">
              <h2 className="font-display text-[15px] font-semibold">{t('backup.history')}</h2>
              <ul className="flex flex-col">
                {s.runs.map((r) => (
                  <RunRow key={r.id} run={r} when={short(r.started_at)} locale={locale} />
                ))}
              </ul>
            </Card>
          )}

          <Card className="flex flex-col gap-1.5 text-[14px]">
            <h2 className="font-display text-[15px] font-semibold">{t('backup.restoreTitle')}</h2>
            <p className="text-muted">{t('backup.restoreHint')}</p>
          </Card>
        </>
      )}
    </div>
  );
}

function RunRow({ run, when, locale }: { run: BackupRun; when: string; locale: string }) {
  const { t } = useTranslation();
  const tone = run.status === 'ok' ? 'text-teal' : run.status === 'failed' ? 'text-red' : 'text-due';
  return (
    <li className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-b border-line py-2 text-[13.5px] last:border-0">
      <span className="tabular w-28 shrink-0 font-mono text-[12.5px] text-muted">{when}</span>
      <span className="text-muted">{t(`backup.trigger.${run.trigger}`)}</span>
      <span className={cn('font-medium', tone)}>{t(`backup.status.${run.status}`)}</span>
      {run.status === 'ok' && (
        <span className="tabular text-muted">
          {formatBytes(run.bytes, locale)} · {t('backup.rows', { count: run.rows ?? 0, n: (run.rows ?? 0).toLocaleString(locale) })}
          {run.files_new ? ` · ${t('backup.filesNew', { count: run.files_new })}` : ''}
        </span>
      )}
      {run.status === 'failed' && run.error && <span className="w-full text-[12.5px] text-muted">{run.error}</span>}
    </li>
  );
}
