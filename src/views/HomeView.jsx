import React, { useMemo, useState } from 'react';
import { GlassCard } from '../components/GlassCard.jsx';
import { GlyphBadge } from '../components/GlyphBadge.jsx';
import { DotMatrixLogo } from '../components/DotMatrixLogo.jsx';
import { EmptyStateCard } from '../components/EmptyStateCard.jsx';
import { HomeInsightCard } from '../components/HomeInsightCard.jsx';
import { BackupReminderBanner } from '../components/BackupReminderBanner.jsx';
import { HeroArrowMatrix } from '../components/HeroArrowMatrix.jsx';
import { resolveSessionType } from '../constants/workouts.js';
import { PlusIcon, SettingsIcon } from '../constants/glyphs.jsx';
import { useI18n } from '../hooks/useI18n.jsx';
import {
  groupSessionsByMonth,
  formatShortDate,
} from '../utils/dates.js';

export function HomeView({
  sessions,
  sessionTypes = [],
  pulseSession,
  displayName = '',
  showHomeInsight = true,
  showBackupReminder = false,
  sessionsSinceLastBackup = 0,
  onQuickCopyBackup,
  onOpenLogSession,
  onEditSession,
  onOpenSettings,
}) {
  const { lang, t } = useI18n();
  const [reminderDismissed, setReminderDismissed] = useState(false);
  const monthGroups = useMemo(() => groupSessionsByMonth(sessions, lang), [sessions, lang]);
  const defaultSplitId = sessionTypes[0]?.id || 'push';

  return (
    <div className="space-y-4 pb-[calc(5.5rem+var(--safe-bottom))]">
      {/* Bold UP! Header with glassy-glassy logo badge & Settings button */}
      <header className="flex items-center justify-between px-0.5 pt-1">
        <div className="flex items-center gap-3">
          <DotMatrixLogo className="w-11 h-11" />
          <h1 className="font-extrabold text-[30px] leading-none tracking-[-0.06em] text-slate-900 dark:text-white select-none">
            UP<span className="text-cyan-500">!</span>
          </h1>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={t('home.openSettings')}
          className="glass-chrome relative min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-400 active:scale-[0.94] transition"
        >
          <SettingsIcon className="w-5 h-5" />
          {showBackupReminder && (
            <span
              aria-hidden="true"
              className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#0B0D10]"
            />
          )}
        </button>
      </header>

      {/* Solid Cyan Hero Card with Fullbody starburst dot-matrix */}
      <div
        className={[
          'relative overflow-hidden rounded-3xl px-5 py-4 space-y-3.5 bg-[#0891B2]/88 dark:bg-[#0891B2]/82 backdrop-blur-2xl text-white border border-cyan-950/15 dark:border-cyan-300/25 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(8,51,68,0.18),0_14px_32px_-12px_rgba(8,145,178,0.45)]',
          pulseSession ? 'animate-cyan-pulse' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <HeroArrowMatrix />

        <div className="relative z-10 space-y-1.5">
          <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-white/85">
            {t('home.totalSessions')}
          </span>

          <div className="font-dot text-[60px] leading-none text-white tracking-tight">
            {sessions.length}
          </div>
        </div>

        {/* Inverted Solid White Primary CTA */}
        <button
          type="button"
          onClick={() => onOpenLogSession(defaultSplitId)}
          className="relative z-10 w-full min-h-[52px] rounded-full bg-white hover:bg-cyan-50 text-[#0891B2] text-[15px] font-bold tracking-tight shadow-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98] outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <PlusIcon className="w-5 h-5 text-[#0891B2]" />
          <span>{t('home.logSession')}</span>
        </button>
      </div>

      {/* Greeting & Insight Card */}
      {showHomeInsight && <HomeInsightCard displayName={displayName} />}

      {/* Backup Reminder Banner (after 10+ sessions without copying code) */}
      {showBackupReminder && !reminderDismissed && (
        <BackupReminderBanner
          sessionsSinceLastBackup={sessionsSinceLastBackup}
          onCopyCode={onQuickCopyBackup}
          onDismiss={() => setReminderDismissed(true)}
        />
      )}

      {/* Monthly Glyph Timeline */}
      <section className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t('home.monthlyTimeline')}
          </h2>
          <span className="tabular-nums text-xs font-medium text-slate-700 dark:text-slate-400">
            {monthGroups.length} {monthGroups.length === 1 ? t('common.month') : t('common.months')}
          </span>
        </div>

        {monthGroups.length === 0 ? (
          <EmptyStateCard
            title={t('home.emptyTitle')}
            description={t('home.emptyDesc')}
            actionLabel={t('home.emptyCta')}
            onAction={() => onOpenLogSession(defaultSplitId)}
          />
        ) : (
          <div className="space-y-3">
            {monthGroups.map((group) => (
              <GlassCard key={group.monthKey} padding="p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <h3 className="text-[15px] font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                    {group.label}
                  </h3>
                  <span className="font-dot text-sm text-cyan-700 dark:text-cyan-300 bg-cyan-500/12 dark:bg-cyan-500/20 px-2.5 py-0.5 rounded-full">
                    {group.sessions.length}
                  </span>
                </div>

                <hr className="divider-dotted mb-3" />

                <div className="flex flex-wrap gap-2">
                  {group.sessions.map((session) => {
                    const meta = resolveSessionType(session.type, sessionTypes);
                    const tooltip = `${meta.name} · ${formatShortDate(session.date, lang)}${
                      session.note ? ` — ${session.note}` : ''
                    }`;
                    return (
                      <div key={session.id} className="flex flex-col items-center gap-1">
                        <GlyphBadge
                          sessionType={meta}
                          size="md"
                          title={tooltip}
                          onClick={() => onEditSession(session)}
                        />
                        <span className="tabular-nums text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-none">
                          {session.date.slice(8, 10)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
