import React from 'react';
import { GlassCard } from './GlassCard.jsx';
import { DottedIcon } from './DottedIcon.jsx';
import {
  getLatestEntry,
  calculateDelta,
  formatDeltaBadge,
  formatWeightDisplay,
} from '../utils/weight.js';
import { formatShortDate } from '../utils/dates.js';
import { useI18n } from '../hooks/useI18n.jsx';

export function ExerciseRow({ exercise, deltaMode = 'start', onClick }) {
  const { lang, t } = useI18n();
  const latest = getLatestEntry(exercise.history);
  const weight = formatWeightDisplay(latest?.raw || '0', exercise.unit, exercise.perSide);
  const deltaInfo = calculateDelta(exercise.history, deltaMode);
  const badgeText = deltaInfo.isPositive
    ? formatDeltaBadge(deltaInfo.delta, exercise.unit)
    : '';

  return (
    <GlassCard
      as="button"
      type="button"
      interactive
      accent="rose"
      padding="px-4 py-3.5"
      onClick={onClick}
      className="w-full text-left flex items-center justify-between gap-3 min-h-[68px]"
    >
      <div className="w-10 h-10 rounded-2xl bg-rose-500/10 dark:bg-rose-500/18 border border-rose-200/70 dark:border-rose-500/25 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
        <DottedIcon name={exercise.icon || 'dumbbell'} className="w-5 h-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h4 className="text-[15px] font-bold text-slate-900 dark:text-slate-100 truncate leading-snug">
            {exercise.name}
          </h4>
        </div>
        <div className="mt-1 flex items-center gap-2 flex-wrap">
          <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
            {latest ? formatShortDate(latest.date, lang) : '—'}
          </span>
          <span className="text-slate-300 dark:text-slate-600 text-[10px]">·</span>
          <span className="tabular-nums text-xs text-slate-400 dark:text-slate-500">
            {exercise.history.length} {exercise.history.length === 1 ? t('common.log') : t('common.logs')}
          </span>
          {badgeText && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/20 border border-rose-200/90 dark:border-rose-500/30 text-rose-600 dark:text-rose-300 tabular-nums text-[11px] font-bold">
              {badgeText}
            </span>
          )}
        </div>
      </div>

      <div className="text-right shrink-0">
        <div className="flex items-baseline justify-end gap-1 text-slate-900 dark:text-white">
          <span className="font-dot text-[22px] leading-none tracking-tight">
            {weight.value}
          </span>
          {weight.perSideTag && (
            <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">{weight.perSideTag}</span>
          )}
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{weight.unitLabel}</span>
        </div>
      </div>
    </GlassCard>
  );
}
