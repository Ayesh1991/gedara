import { outbox } from '@/lib/offline';
import { markSignOutAsked } from '@/lib/quick/signout';
import { Link, createFileRoute, type LinkProps } from '@tanstack/react-router';
import { BellRing, ChevronRight, DatabaseBackup, HardDrive, HardDriveDownload, ListPlus, MapPin, MessageCircleQuestion, Palette, Ruler, Shapes, Smartphone, Sparkles, Stethoscope, type LucideIcon, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { supabase } from '@/lib/supabase';

export const Route = createFileRoute('/_app/settings/')({
  component: SettingsPage,
});

function SettingsLink({
  to,
  icon: Icon,
  title,
  hint,
}: {
  to: LinkProps['to'];
  icon: LucideIcon;
  title: string;
  hint: string;
}) {
  return (
    <Link to={to} className="block">
      <Card className="flex items-center gap-4 transition-colors hover:border-white/25">
        <div className="brand-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#05070F]">
          <Icon className="h-5 w-5" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-display font-semibold">{title}</div>
          <div className="text-sm text-muted">{hint}</div>
        </div>
        <ChevronRight className="h-5 w-5 text-muted" aria-hidden />
      </Card>
    </Link>
  );
}

function SettingsPage() {
  const { t } = useTranslation();
  const { membership } = Route.useRouteContext();
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-[30px] font-semibold tracking-tight">{t('settings.title')}</h1>

      <SettingsLink to="/places" icon={MapPin} title={t('nav.places')} hint={t('settings.placesHint')} />
      <SettingsLink
        to="/settings/notifications"
        icon={BellRing}
        title={t('notifications.title')}
        hint={t('settings.notificationsHint')}
      />
      <SettingsLink
        to="/money/accounts"
        icon={Wallet}
        title={t('money.accounts.title')}
        hint={t('settings.accountsHint')}
      />
      <SettingsLink to="/settings/matching" icon={Sparkles} title={t('matching.title')} hint={t('settings.matchingHint')} />
      <SettingsLink to="/settings/ask" icon={MessageCircleQuestion} title={t('ask.title')} hint={t('ask.settingsHint')} />
      <SettingsLink
        to="/settings/categories"
        icon={Shapes}
        title={t('categories.title')}
        hint={t('settings.categoriesHint')}
      />
      <SettingsLink to="/settings/place-types" icon={MapPin} title={t('placeTypes.title')} hint={t('settings.placeTypesHint')} />
      <SettingsLink to="/settings/fields" icon={ListPlus} title={t('fields.title')} hint={t('settings.fieldsHint')} />
      <SettingsLink to="/settings/units" icon={Ruler} title={t('units.title')} hint={t('settings.unitsHint')} />
      <SettingsLink
        to="/settings/devices"
        icon={Smartphone}
        title={t('scale.devices.pageTitle')}
        hint={t('settings.devicesHint')}
      />
      <SettingsLink to="/settings/storage" icon={HardDrive} title={t('storage.title')} hint={t('settings.storageHint')} />
      <SettingsLink to="/settings/backup" icon={DatabaseBackup} title={t('backup.title')} hint={t('settings.backupHint')} />
      <SettingsLink to="/settings/export" icon={HardDriveDownload} title={t('export.title')} hint={t('settings.exportHint')} />
      <SettingsLink
        to="/settings/appearance"
        icon={Palette}
        title={t('settings.appearance')}
        hint={t('settings.appearanceHint')}
      />
      <SettingsLink
        to="/settings/diagnostics"
        icon={Stethoscope}
        title={t('settings.diagnostics')}
        hint={t('settings.diagnosticsHint')}
      />

      <Card className="space-y-3">
        <div className="text-sm">{t('settings.signedInAs', { email: membership.email })}</div>
        <div className="text-sm text-muted">{t('settings.role', { role: t(`shell.roles.${membership.role}`) })}</div>
        <Button
          variant="destructive"
          className="w-full"
          onClick={() => {
            // Quick spend entries still waiting on this phone go with a sign-out: say so first.
            const waiting = outbox.list().filter((o) => o.kind === 'spend').length;
            if (waiting > 0 && !window.confirm(t('quick.signOutWarn', { count: waiting }))) return;
            markSignOutAsked();
            void supabase.auth.signOut();
          }}
        >
          {t('settings.signOut')}
        </Button>
      </Card>
    </div>
  );
}
