import React from 'react';
import { HeroArrowMatrix } from './HeroArrowMatrix.jsx';
import { PlusIcon } from '../constants/glyphs.jsx';
import { useI18n } from '../hooks/useI18n.jsx';

const DOT_ROWS = [0, 1, 2, 3];
const DOT_COLS = [0, 1, 2, 3, 4, 5];

/**
 * Miniature UP! home screen preview that reflects Theme (light/dark) and
 * Language (EN/DA) changes live inside the first-load onboarding wizard.
 */
export const PreferencesPreviewCard = React.memo(function PreferencesPreviewCard({
  isDark = false,
}) {
  const { t } = useI18n();

  return (
    <div
      aria-hidden="true"
      className={[
        'relative overflow-hidden rounded-2xl border p-3.5 space-y-2.5 transition-colors duration-200 select-none',
        isDark
          ? 'bg-[#0B0D10] border-white/12'
          : 'bg-[#F6FAFF] border-slate-900/12',
      ].join(' ')}
    >
      {/* Subtle cyan halftone dot cluster in upper-right corner */}
      <svg
        viewBox="0 0 96 60"
        className="pointer-events-none absolute right-0 top-0 w-24 h-15 opacity-55"
        fill="none"
      >
        {DOT_ROWS.map((r) =>
          DOT_COLS.map((c) => {
            const dist = Math.hypot((5 - c) * 0.9, r * 1.1);
            const radius = Math.max(0.8, 3.6 - dist * 0.62);
            const alpha = Math.max(0.08, (isDark ? 0.34 : 0.28) - dist * 0.045);
            return (
              <circle
                key={`${r}-${c}`}
                cx={12 + c * 15}
                cy={8 + r * 14}
                r={radius}
                fill={`rgba(6, 182, 212, ${alpha.toFixed(2)})`}
              />
            );
          })
        )}
      </svg>

      {/* Miniature top row: UP! wordmark + localized greeting pill */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={[
            'font-extrabold text-[17px] leading-none tracking-[-0.06em] transition-colors duration-200',
            isDark ? 'text-white' : 'text-slate-900',
          ].join(' ')}
        >
          UP<span className="text-cyan-500">!</span>
        </span>
        <span
          className={[
            'inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold border transition-colors duration-200',
            isDark
              ? 'bg-zinc-900/75 border-white/12 text-slate-200'
              : 'bg-white/80 border-slate-900/10 text-slate-700',
          ].join(' ')}
        >
          {t('onboarding.previewGreeting')}
        </span>
      </div>

      {/* Miniature cyan Total Sessions hero card */}
      <div className="relative overflow-hidden rounded-2xl px-3.5 py-3 space-y-2.5 bg-[#0891B2]/90 text-white border border-cyan-950/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.38)]">
        <HeroArrowMatrix />

        <div className="relative z-10 space-y-1">
          <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-white/85">
            {t('home.totalSessions')}
          </span>
          <div className="font-dot text-[32px] leading-none text-white tracking-tight">
            12
          </div>
        </div>

        <div className="relative z-10 w-full min-h-[34px] rounded-full bg-white text-[#0891B2] text-[12px] font-bold tracking-tight shadow-xs flex items-center justify-center gap-1.5">
          <PlusIcon className="w-3.5 h-3.5 text-[#0891B2]" />
          <span>{t('home.logSession')}</span>
        </div>
      </div>
    </div>
  );
});
