// The TV on the House page (Phase 8c): power, the app in front and the volume, then (when it can be
// controlled) volume − / mute / +, play/pause, an arrow pad with OK, Back and Home, and the four apps.
// Presses are sent at once and in order (useHomeControl); the TV's own report updates the card.
// Status colours as everywhere: on = teal, unavailable = faint; no gold here (the House page's only
// primary action stays where it is). Every number in the mono font.
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home as HomeIcon,
  Minus,
  Pause,
  Play,
  Plus,
  Settings,
  Tv,
  Volume2,
  VolumeX,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { TV_APPS, type HomeAction, type TvApp, type TvKey } from '@home/protocol';
import { Toggle } from '@/components/ui/toggle';
import { displayName, isAvailable, isOn, tvApp, tvVolume, type HomeEntity } from '@/lib/home/queries';
import { cn } from '@/lib/utils';

type Act = (e: HomeEntity, action: HomeAction, args?: Record<string, unknown>) => Promise<void>;

function Pad({ label, onPress, disabled, children, className, testId }: {
  label: string;
  onPress: () => void;
  disabled: boolean;
  children: ReactNode;
  className?: string;
  testId?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onPress}
      data-testid={testId}
      className={cn(
        'glass flex h-12 w-12 items-center justify-center rounded-full transition-transform active:scale-95 disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100',
        className,
      )}
    >
      {children}
    </button>
  );
}

const ARROWS: { key: TvKey; icon: LucideIcon; area: string }[] = [
  { key: 'DPAD_UP', icon: ChevronUp, area: 'col-start-2 row-start-1' },
  { key: 'DPAD_LEFT', icon: ChevronLeft, area: 'col-start-1 row-start-2' },
  { key: 'DPAD_RIGHT', icon: ChevronRight, area: 'col-start-3 row-start-2' },
  { key: 'DPAD_DOWN', icon: ChevronDown, area: 'col-start-2 row-start-3' },
];

export function TvCard({ e, canWrite, act, busy }: { e: HomeEntity; canWrite: boolean; act: Act; busy: boolean }) {
  const { t } = useTranslation();
  const available = isAvailable(e);
  const on = isOn(e);
  const can = canWrite && e.controllable && available;
  const live = can && on;
  const vol = tvVolume(e);
  const muted = e.attrs.is_volume_muted === true;
  const playing = e.state === 'playing';
  const front = on ? tvApp(e.attrs.app_name) : null;
  const frontApp = front && 'app' in front ? front.app : null;
  const frontWord = !front ? null : 'name' in front ? front.name : front.app === 'home' ? t('house.tv.homeScreen') : t(`house.tv.appNames.${front.app}`);
  const press = (action: HomeAction, args?: Record<string, unknown>) => void act(e, action, args);
  const stateWord = !available
    ? t('house.state.unavailable')
    : t(`house.tv.states.${e.state}`, { defaultValue: on ? t('house.state.on') : t('house.state.off') });

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-black/20 p-4" data-testid="tv-card">
      <div className="flex items-center gap-3">
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', !available ? 'bg-white/5 text-faint' : on ? 'bg-teal/15 text-teal' : 'bg-white/5 text-muted')}>
          <Tv className="h-5 w-5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15.5px] font-medium">{displayName(e)}</span>
          <span className="block text-[13px] leading-snug text-muted [overflow-wrap:anywhere]" data-testid="tv-status">
            {stateWord}
            {frontWord && ` · ${frontWord}`}
            {on && vol !== null && (
              <>
                {' · '}
                <span className="tabular font-mono">{muted ? t('house.tv.muted') : t('house.tv.volume', { v: vol })}</span>
              </>
            )}
          </span>
        </span>
        {e.controllable && (
          <Toggle on={on} disabled={!can || busy} label={t('house.tv.power', { name: displayName(e) })} onChange={(v) => press(v ? 'turn_on' : 'turn_off')} />
        )}
      </div>

      {e.controllable && (
        <>
          <div className="flex items-center justify-center gap-3" role="group" aria-label={t('house.tv.volumeGroup')}>
            <Pad label={t('house.tv.volumeDown')} disabled={!live} onPress={() => press('volume_down')}>
              <Minus className="h-5 w-5" aria-hidden />
            </Pad>
            <Pad label={muted ? t('house.tv.unmute') : t('house.tv.mute')} disabled={!live} onPress={() => press('volume_mute')} className={muted ? 'text-caution' : undefined}>
              {muted ? <VolumeX className="h-5 w-5" aria-hidden /> : <Volume2 className="h-5 w-5" aria-hidden />}
            </Pad>
            <Pad label={t('house.tv.volumeUp')} disabled={!live} onPress={() => press('volume_up')}>
              <Plus className="h-5 w-5" aria-hidden />
            </Pad>
            <Pad label={t('house.tv.playPause')} disabled={!live} onPress={() => press('play_pause')}>
              {playing ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
            </Pad>
          </div>

          <div className="flex items-center justify-center gap-4">
            <Pad label={t('house.tv.back')} disabled={!live} onPress={() => press('key', { key: 'BACK' })}>
              <ArrowLeft className="h-5 w-5" aria-hidden />
            </Pad>
            <div className="grid grid-cols-3 grid-rows-3 gap-1.5" role="group" aria-label={t('house.tv.arrows')} data-testid="tv-dpad">
              {ARROWS.map(({ key, icon: Icon, area }) => (
                <Pad key={key} label={t(`house.tv.keys.${key}`)} disabled={!live} onPress={() => press('key', { key })} className={area}>
                  <Icon className="h-6 w-6" aria-hidden />
                </Pad>
              ))}
              <Pad
                label={t('house.tv.keys.DPAD_CENTER')}
                disabled={!live}
                onPress={() => press('key', { key: 'DPAD_CENTER' })}
                className="col-start-2 row-start-2 border-teal/40 font-display text-[14px] font-semibold"
                testId="tv-ok"
              >
                {t('house.tv.ok')}
              </Pad>
            </div>
            <Pad label={t('house.tv.keys.HOME')} disabled={!live} onPress={() => press('key', { key: 'HOME' })}>
              <HomeIcon className="h-5 w-5" aria-hidden />
            </Pad>
          </div>

          <div className="flex items-center justify-center gap-3" role="group" aria-label={t('house.tv.moreKeys')}>
            <Pad label={t('house.tv.keys.SETTINGS')} disabled={!live} onPress={() => press('key', { key: 'SETTINGS' })}>
              <Settings className="h-5 w-5" aria-hidden />
            </Pad>
            <Pad label={t('house.tv.keys.ESCAPE')} disabled={!live} onPress={() => press('key', { key: 'ESCAPE' })} className="font-display text-[11.5px] font-semibold">
              {t('house.tv.exit')}
            </Pad>
            <Pad label={t('house.tv.keys.CHANNEL_DOWN')} disabled={!live} onPress={() => press('key', { key: 'CHANNEL_DOWN' })} className="font-display text-[12px] font-semibold">
              {t('house.tv.chDown')}
            </Pad>
            <Pad label={t('house.tv.keys.CHANNEL_UP')} disabled={!live} onPress={() => press('key', { key: 'CHANNEL_UP' })} className="font-display text-[12px] font-semibold">
              {t('house.tv.chUp')}
            </Pad>
          </div>

          <div className="grid grid-cols-2 gap-2" role="group" aria-label={t('house.tv.apps')}>
            {TV_APPS.map((app: TvApp) => (
              <button
                key={app}
                type="button"
                disabled={!live}
                onClick={() => press('open_app', { app })}
                aria-pressed={frontApp === app}
                className="h-11 truncate rounded-full border odd:last:col-span-2 border-line-2 px-3 text-[14px] text-muted transition-colors hover:text-text disabled:opacity-40 aria-pressed:border-teal/60 aria-pressed:text-text"
              >
                {t(`house.tv.appNames.${app}`)}
              </button>
            ))}
          </div>
          {!on && available && <p className="text-center text-[13px] text-muted">{t('house.tv.offHint')}</p>}
        </>
      )}
    </div>
  );
}
