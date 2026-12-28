import React, { useMemo } from 'react';
import { GlassCard } from './GlassCard.jsx';
import { GlyphBadge } from './GlyphBadge.jsx';
import { formatNumber } from '../utils/weight.js';
import { formatShortMonth } from '../utils/dates.js';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * 1) Monthly Sessions Stacked Dot-Matrix Chart (last 6 calendar months).
 */
export function MonthlySessionsChart({ sessions = [] }) {
  const { lang, t } = useI18n();
  const months = useMemo(() => {
    const now = new Date();
    const list = [];
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const count = sessions.filter((s) => String(s.date || '').startsWith(key)).length;
      list.push({
        key,
        label: formatShortMonth(d, lang),
        count,
      });
    }
    return list;
  }, [sessions, lang]);

  const maxCount = Math.max(1, ...months.map((m) => m.count));
  const maxDots = 8;

  return (
    <GlassCard padding="p-4" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {t('stats.monthlySessions')}
        </h2>
        <span className="tabular-nums text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {t('stats.last6Mo')}
        </span>
      </div>
      <hr className="divider-dotted" />

      <div className="grid grid-cols-6 gap-2 items-end pt-2">
        {months.map((m) => {
          const litDots =
            m.count === 0
              ? 0
              : Math.max(1, Math.min(maxDots, Math.round((m.count / maxCount) * maxDots)));
          return (
            <div key={m.key} className="flex flex-col items-center gap-1.5">
              <span
                className={[
                  'tabular-nums text-xs font-bold leading-none',
                  m.count > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-400 dark:text-slate-600',
                ].join(' ')}
              >
                {m.count}
              </span>

              <div className="flex flex-col-reverse items-center gap-1 h-[84px] justify-start">
                {Array.from({ length: maxDots }).map((_, idx) => {
                  const isLit = idx < litDots;
                  return (
                    <span
                      key={idx}
                      className={[
                        'w-4 h-[7px] rounded-full transition-colors',
                        isLit ? 'bg-amber-600 dark:bg-amber-500' : 'bg-slate-200/60 dark:bg-white/8',
                      ].join(' ')}
                    />
                  );
                })}
              </div>

              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {m.label}
              </span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}

/**
 * 2) Split Distribution Segmented Donut Ring Chart + Legend.
 */
export function SplitDonutChart({ countsByType = [], totalSessions = 0 }) {
  const { t } = useI18n();
  const size = 124;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const segments =
    totalSessions > 0
      ? countsByType
          .filter((item) => item.count > 0)
          .map((item) => {
            const fraction = item.count / totalSessions;
            const dashLen = Math.max(2, fraction * circumference);
            const seg = {
              ...item,
              dashArray: `${dashLen} ${circumference}`,
              dashOffset: -cumulativeOffset,
            };
            cumulativeOffset += fraction * circumference;
            return seg;
          })
      : [];

  return (
    <GlassCard padding="p-4" className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {t('stats.splitBreakdown')}
        </h2>
        <span className="tabular-nums text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {totalSessions} {t('common.total')}
        </span>
      </div>
      <hr className="divider-dotted" />

      <div className="flex items-center gap-4">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90 block"
            role="img"
            aria-label="Workout split distribution donut chart"
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(148, 163, 184, 0.22)"
              strokeWidth={strokeWidth}
            />
            {segments.map((seg) => (
              <circle
                key={seg.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.dotColor || '#06B6D4'}
                strokeWidth={strokeWidth}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-dot text-3xl leading-none text-slate-900 dark:text-white">
              {totalSessions}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
              {totalSessions === 1 ? t('common.session') : t('common.sessions')}
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          {countsByType.map((type) => (
            <div
              key={type.id}
              className="flex items-center justify-between gap-2 py-0.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <GlyphBadge sessionType={type} size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {type.name || type.label}
                  </div>
                  <div className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                    {type.pct}%
                  </div>
                </div>
              </div>
              <span className="tabular-nums text-sm font-bold text-slate-900 dark:text-slate-100 shrink-0">
                {type.count}
              </span>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}

/**
 * 3) Muscle Groups with Most Improvement (matches Top PR Gains card identically).
 */
export function MuscleImprovementCard({
  muscleGains = [],
  deltaMode = 'start',
}) {
  const { t, tMuscle } = useI18n();
  const maxPct = Math.max(1, ...muscleGains.map((item) => item.avgPct));

  return (
    <GlassCard padding="p-4" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {t('stats.muscleImprovement')}
        </h2>
        <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 shrink-0">
          {deltaMode === 'start' ? t('common.vsStart') : t('common.vsLast')}
        </span>
      </div>
      <hr className="divider-dotted" />

      {muscleGains.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
          {t('stats.muscleEmpty')}
        </p>
      ) : (
        <div className="space-y-3">
          {muscleGains.slice(0, 6).map((item) => {
            const barPct = Math.max(18, Math.min(100, Math.round((item.avgPct / maxPct) * 100)));
            return (
              <div
                key={item.muscleGroup}
                className="w-full text-left space-y-1.5 rounded-2xl p-2 -mx-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {tMuscle(item.muscleGroup)}
                  </span>
                  <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full bg-amber-500/15 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 tabular-nums font-bold text-xs">
                    +{item.avgPct}%
                  </span>
                </div>

                {/* Flat solid amber progress bar */}
                <div className="h-2.5 w-full rounded-full bg-slate-200/75 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-600 dark:bg-amber-500"
                    style={{ width: `${barPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    {item.liftCount} {item.liftCount === 1 ? t('common.lift') : t('common.lifts')}
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {item.gainSummary ? t('stats.totalGain', { gain: item.gainSummary }) : ''}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
}

/**
 * 4) Top PR Gains Horizontal Visual Bars (Start vs. Current weight).
 */
export function TopPrBarsChart({
  improvements = [],
  deltaMode = 'start',
  onSelectExercise,
}) {
  const { t } = useI18n();
  const maxWeightDelta = Math.max(
    1,
    ...improvements
      .filter((item) => item.isWeight !== false)
      .map((item) => item.convertedDelta ?? item.delta)
  );

  return (
    <GlassCard padding="p-4" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {t('stats.topPrGains')}
        </h2>
        <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 shrink-0">
          {deltaMode === 'start' ? t('common.vsStart') : t('common.vsLast')}
        </span>
      </div>
      <hr className="divider-dotted" />

      {improvements.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
          {t('stats.prEmpty')}
        </p>
      ) : (
        <div className="space-y-3">
          {improvements.slice(0, 6).map((item) => {
            const isWeight = item.isWeight !== false;
            const barPct = isWeight
              ? Math.max(18, Math.min(100, Math.round(((item.convertedDelta ?? item.delta) / maxWeightDelta) * 100)))
              : Math.max(18, Math.min(100, item.pctGain || 18));
            const unitLabel = String(item.exercise.unit || 'Kg').toLowerCase();
            return (
              <button
                key={item.exercise.id}
                type="button"
                onClick={() => onSelectExercise(item.exercise.id)}
                className="w-full text-left space-y-1.5 rounded-2xl p-2 -mx-2 hover:bg-slate-50 dark:hover:bg-white/5 active:scale-[0.99] transition outline-none focus:outline-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {item.exercise.name}
                  </span>
                  <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full bg-amber-500/15 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 tabular-nums font-bold text-xs">
                    {item.badge}
                  </span>
                </div>

                {/* Flat solid amber progress bar */}
                <div className="h-2.5 w-full rounded-full bg-slate-200/75 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-600 dark:bg-amber-500"
                    style={{ width: `${barPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{t('stats.startValue', { value: formatNumber(item.baselineValue), unit: unitLabel })}</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {t('stats.nowValue', { value: formatNumber(item.latestValue), unit: unitLabel })}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
}
