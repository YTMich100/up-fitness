import React from 'react';
import { HomeIcon, LiftsIcon, StatsIcon } from '../constants/glyphs.jsx';
import { DottedIcon } from './DottedIcon.jsx';
import { HAPTIC, triggerHaptic } from '../utils/haptics.js';
import { useI18n } from '../hooks/useI18n.jsx';

const TAB_ACTIVE_STYLES = {
  home: {
    pill: 'bg-cyan-600/22 text-cyan-950 dark:bg-cyan-500/25 dark:text-cyan-100',
    icon: 'text-cyan-800 dark:text-cyan-300',
    ring: 'focus-visible:ring-cyan-500/40',
  },
  session: {
    pill: 'bg-cyan-600/22 text-cyan-950 dark:bg-cyan-500/25 dark:text-cyan-100',
    icon: 'text-cyan-800 dark:text-cyan-300',
    ring: 'focus-visible:ring-cyan-500/40',
  },
  lifts: {
    pill: 'bg-rose-600/20 text-rose-950 dark:bg-rose-500/25 dark:text-rose-100',
    icon: 'text-rose-700 dark:text-rose-300',
    ring: 'focus-visible:ring-rose-500/40',
  },
  stats: {
    pill: 'bg-amber-500/24 text-amber-950 dark:bg-amber-500/25 dark:text-amber-100',
    icon: 'text-amber-700 dark:text-amber-300',
    ring: 'focus-visible:ring-amber-500/40',
  },
};

export function BottomNav({
  activeTab,
  onChangeTab,
  activeSessionType = null,
}) {
  const { t } = useI18n();
  const tabs = [
    { id: 'home', label: t('nav.home'), Icon: HomeIcon },
    { id: 'lifts', label: t('nav.lifts'), Icon: LiftsIcon },
    { id: 'stats', label: t('nav.stats'), Icon: StatsIcon },
  ];

  if (activeSessionType) {
    tabs.splice(1, 0, {
      id: 'session',
      label: t('nav.live'),
      customIcon: activeSessionType.icon || 'lightning',
      isLive: true,
    });
  }

  const isFour = tabs.length === 4;
  const activeIndex = Math.max(0, tabs.findIndex((t) => t.id === activeTab));
  const activeTheme = TAB_ACTIVE_STYLES[activeTab] || TAB_ACTIVE_STYLES.home;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center pointer-events-none px-4"
      style={{ paddingBottom: 'max(14px, var(--safe-bottom))' }}
    >
      <nav
        aria-label="Primary navigation"
        className={[
          'glass-pill touch-manipulation relative pointer-events-auto grid p-1.5 rounded-full w-full gap-1',
          isFour ? 'grid-cols-4 max-w-[368px]' : 'grid-cols-3 max-w-[332px]',
        ].join(' ')}
      >
        {/* Glassy sliding active capsule pill (no harsh outline) */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 rounded-full backdrop-blur-2xl border border-slate-900/10 dark:border-white/12 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.14),inset_0_1.5px_0_rgba(255,255,255,0.9)] transition-[transform,background-color,color] duration-150 ease-out will-change-transform ${activeTheme.pill}`}
          style={{
            width: `calc((100% - 12px - ${(tabs.length - 1) * 4}px) / ${tabs.length})`,
            transform: `translate3d(calc(${activeIndex} * (100% + 4px)), 0, 0)`,
          }}
        />

        {tabs.map(({ id, label, Icon, customIcon, isLive }) => {
          const isActive = activeTab === id;
          const theme = TAB_ACTIVE_STYLES[id] || TAB_ACTIVE_STYLES.home;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id !== activeTab) triggerHaptic(HAPTIC.tick);
                onChangeTab(id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={[
                'touch-manipulation relative z-10 w-full h-11 flex items-center justify-center gap-1.5 rounded-full transition-[transform,color] duration-100 ease-out active:scale-95 outline-none focus:outline-none focus-visible:ring-2',
                theme.ring,
                isActive
                  ? theme.pill
                      .split(' ')
                      .filter((c) => c.startsWith('text-') || c.startsWith('dark:text-'))
                      .join(' ') || 'text-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
              ].join(' ')}
            >
              {isLive && (
                <span
                  aria-hidden="true"
                  className="animate-status-led absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-cyan-500"
                />
              )}
              {customIcon ? (
                <DottedIcon
                  name={customIcon}
                  className={[
                    'w-[18px] h-[18px] shrink-0 transition-colors duration-100',
                    isActive ? theme.icon : 'text-slate-500',
                  ].join(' ')}
                />
              ) : (
                <Icon
                  className={[
                    'w-[18px] h-[18px] shrink-0 transition-colors duration-100',
                    isActive ? theme.icon : 'text-slate-500',
                  ].join(' ')}
                />
              )}
              <span
                className={
                  id === 'home'
                    ? 'font-extrabold text-[13.5px] tracking-[-0.04em]'
                    : 'text-[12.5px] font-semibold'
                }
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
