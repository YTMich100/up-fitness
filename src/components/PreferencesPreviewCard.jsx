import React from 'react';
import { DottedIcon } from './DottedIcon.jsx';
import { PlusIcon } from '../constants/glyphs.jsx';
import { useI18n } from '../hooks/useI18n.jsx';

const DOT_ROWS = [0, 1, 2, 3];
const DOT_COLS = [0, 1, 2, 3, 4, 5, 6, 7];

/**
 * Miniature UP! Lifts screen preview that reflects Theme (light/dark) and
 * Language (EN/DA) changes live inside the first-load onboarding wizard.
 */
export const PreferencesPreviewCard = React.memo(function PreferencesPreviewCard({
  isDark = false,
}) {
  const { t, tMuscle } = useI18n();

  return (
    <div
      aria-hidden="true"
      className={[
        'relative overflow-hidden rounded-2xl border p-3.5 space-y-2 transition-colors duration-200 select-none',
        isDark
          ? 'bg-[#0B0D10] border-white/12'
          : 'bg-[#F6FAFF] border-slate-900/12',
      ].join(' ')}
    >
      {/* Subtle red/rose halftone dot sweep across top edge matching Lifts tab */}
      <svg
        viewBox="0 0 144 60"
        className="pointer-events-none absolute inset-x-0 top-0 w-full h-15 opacity-55"
        preserveAspectRatio="xMaxYMin slice"
        fill="none"
      >
        {DOT_ROWS.map((r) =>
          DOT_COLS.map((c) => {
            const dist = Math.hypot((6.2 - c) * 0.72, r * 1.15);
            const radius = Math.max(0.75, 3.4 - dist * 0.55);
            const alpha = Math.max(0.06, (isDark ? 0.34 : 0.26) - dist * 0.042);
            return (
              <circle
                key={`${r}-${c}`}
                cx={14 + c * 17}
                cy={8 + r * 14}
                r={radius}
                fill={`rgba(239, 68, 68, ${alpha.toFixed(2)})`}
              />
            );
          })
        )}
      </svg>

      {/* Miniature Lifts header: Title + tracked count, and rose + Add button */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-0.5">
        <div className="min-w-0">
          <div
            className={[
              'text-[16px] font-extrabold tracking-tight leading-none transition-colors duration-200',
              isDark ? 'text-white' : 'text-slate-900',
            ].join(' ')}
          >
            {t('lifts.title')}
          </div>
          <div
            className={[
              'tabular-nums text-[10px] font-medium mt-1 leading-none transition-colors duration-200',
              isDark ? 'text-slate-400' : 'text-slate-600',
            ].join(' ')}
          >
            {t('lifts.tracked', { count: 3, unit: t('common.exercises') })}
          </div>
        </div>

        <span className="rounded-full bg-[#E11D48] text-white px-2.5 py-1 text-[10px] font-semibold inline-flex items-center gap-1 shrink-0 shadow-xs">
          <PlusIcon className="w-3 h-3 text-white" />
          <span>{t('common.add')}</span>
        </span>
      </div>

      {/* Miniature All Splits filter bar */}
      <div
        className={[
          'relative z-10 rounded-xl px-2.5 py-1.5 border flex items-center justify-between gap-2 transition-colors duration-200',
          isDark
            ? 'bg-[#14171D] border-white/8'
            : 'bg-white border-slate-200/85',
        ].join(' ')}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className={isDark ? 'text-rose-400 shrink-0' : 'text-rose-600 shrink-0'}>
            <DottedIcon name="grid" className="w-3.5 h-3.5" />
          </span>
          <span
            className={[
              'text-[11px] font-bold truncate transition-colors duration-200',
              isDark ? 'text-slate-100' : 'text-slate-900',
            ].join(' ')}
          >
            {t('lifts.allSplits')}
          </span>
        </div>

        <span
          className={[
            'tabular-nums text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none shrink-0 transition-colors duration-200',
            isDark
              ? 'bg-white/10 text-slate-300'
              : 'bg-slate-100 text-slate-600',
          ].join(' ')}
        >
          3
        </span>
      </div>

      {/* Miniature Lift row */}
      <div
        className={[
          'relative z-10 rounded-2xl px-3 py-2.5 border flex items-center justify-between gap-2.5 transition-colors duration-200',
          isDark
            ? 'bg-[#14171D] border-white/8'
            : 'bg-white border-slate-200/85',
        ].join(' ')}
      >
        <div
          className={[
            'w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-colors duration-200',
            isDark
              ? 'bg-rose-500/18 border-rose-500/25 text-rose-400'
              : 'bg-rose-500/10 border-rose-200/70 text-rose-600',
          ].join(' ')}
        >
          <DottedIcon name="chest" className="w-4 h-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div
            className={[
              'text-[12px] font-bold leading-snug truncate transition-colors duration-200',
              isDark ? 'text-slate-100' : 'text-slate-900',
            ].join(' ')}
          >
            Incline Press
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
            <span
              className={[
                'tabular-nums text-[10px] leading-none transition-colors duration-200',
                isDark ? 'text-slate-400' : 'text-slate-500',
              ].join(' ')}
            >
              {tMuscle('Chest')} · 4 {t('common.logs')}
            </span>
            <span
              className={[
                'inline-flex items-center px-1.5 py-0.5 rounded-full border tabular-nums text-[10px] font-bold leading-none transition-colors duration-200',
                isDark
                  ? 'bg-rose-500/20 border-rose-500/30 text-rose-300'
                  : 'bg-rose-50 border-rose-200/90 text-rose-600',
              ].join(' ')}
            >
              +7.5 kg
            </span>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div
            className={[
              'flex items-baseline justify-end gap-0.5 transition-colors duration-200',
              isDark ? 'text-white' : 'text-slate-900',
            ].join(' ')}
          >
            <span className="font-dot text-[20px] leading-none tracking-tight">85</span>
            <span
              className={[
                'text-[10px] font-semibold transition-colors duration-200',
                isDark ? 'text-slate-400' : 'text-slate-500',
              ].join(' ')}
            >
              kg
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});
