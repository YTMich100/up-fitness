import React, { useMemo } from 'react';
import {
  MonthlySessionsChart,
  SplitDonutChart,
  MuscleImprovementCard,
  TopPrBarsChart,
} from '../components/StatsCharts.jsx';
import { DottedIcon } from '../components/DottedIcon.jsx';
import { hydrateSessionType } from '../constants/workouts.js';
import { SettingsIcon } from '../constants/glyphs.jsx';
import { getCurrentMonthKey, getMonthKey } from '../utils/dates.js';
import { useI18n } from '../hooks/useI18n.jsx';
import {
  calculateDelta,
  convertWeight,
  formatDeltaBadge,
  formatNumber,
  isWeightUnit,
} from '../utils/weight.js';

/**
 * Largest-remainder percentage rounding so legend percentages always sum to 100%.
 */
function assignExactPercentages(rows, total) {
  if (total <= 0) return rows.map((r) => ({ ...r, pct: 0 }));

  const scaled = rows.map((row, idx) => {
    const exact = (row.count / total) * 100;
    const floor = Math.floor(exact);
    return { idx, floor, rem: exact - floor };
  });

  let remaining = 100 - scaled.reduce((sum, item) => sum + item.floor, 0);
  const byRem = [...scaled].sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < byRem.length && remaining > 0; i += 1) {
    if (rows[byRem[i].idx].count > 0) {
      scaled[byRem[i].idx].floor += 1;
      remaining -= 1;
    }
  }

  return rows.map((row, idx) => ({ ...row, pct: scaled[idx].floor }));
}

export function StatsView({
  sessions,
  exercises,
  sessionTypes = [],
  deltaMode,
  defaultUnit = 'Kg',
  showBackupReminder = false,
  onOpenSettings,
  onSelectExercise,
}) {
  const { t } = useI18n();
  const stats = useMemo(() => {
    const currentMonth = getCurrentMonthKey();
    const thisMonthSessions = sessions.filter(
      (s) => getMonthKey(s.date) === currentMonth
    ).length;

    const hydrated = sessionTypes.map(hydrateSessionType);
    const knownIds = new Set(hydrated.map((t) => t.id));
    const otherCount = sessions.filter((s) => !knownIds.has(s.type)).length;

    const rawCounts = hydrated.map((type) => ({
      ...type,
      count: sessions.filter((s) => s.type === type.id).length,
    }));

    if (otherCount > 0) {
      rawCounts.push({
        id: '__other__',
        name: t('common.other'),
        label: t('common.other'),
        icon: 'diamond',
        dotColor: '#64748B',
        chipBg: 'bg-slate-100',
        bg: 'bg-slate-100',
        border: 'border-slate-200',
        glyph: 'text-slate-600',
        count: otherCount,
      });
    }

    const countsByType = assignExactPercentages(rawCounts, sessions.length);

    const targetUnit = defaultUnit === 'Lbs' ? 'Lbs' : 'Kg';
    const targetUnitLabel = targetUnit.toLowerCase();

    const improvements = exercises
      .map((exercise) => {
        const info = calculateDelta(exercise.history, deltaMode);
        const weightBased = isWeightUnit(exercise.unit);
        const convertedDelta = weightBased
          ? convertWeight(info.delta, exercise.unit, targetUnit)
          : 0;
        const pctGain =
          info.baselineValue > 0
            ? Math.round((info.delta / info.baselineValue) * 100)
            : 0;
        return {
          exercise,
          ...info,
          isWeight: weightBased,
          convertedDelta,
          pctGain,
          badge: info.isPositive ? formatDeltaBadge(info.delta, exercise.unit) : '',
        };
      })
      .filter((item) => item.isPositive)
      .sort((a, b) => {
        if (a.isWeight !== b.isWeight) return a.isWeight ? -1 : 1;
        if (a.isWeight) return b.convertedDelta - a.convertedDelta;
        return b.pctGain - a.pctGain;
      });

    const byMuscle = new Map();
    for (const item of improvements) {
      const key = item.exercise.muscleGroup || 'Other';
      const entry = byMuscle.get(key) || {
        muscleGroup: key,
        liftCount: 0,
        weightLiftCount: 0,
        sumPct: 0,
        totalDelta: 0,
      };
      const pct = item.baselineValue > 0 ? (item.delta / item.baselineValue) * 100 : 0;
      entry.liftCount += 1;
      entry.sumPct += pct;
      if (item.isWeight) {
        entry.weightLiftCount += 1;
        entry.totalDelta += item.convertedDelta;
      }
      byMuscle.set(key, entry);
    }

    const muscleGains = [...byMuscle.values()]
      .map((entry) => {
        const roundedTotal = Math.round(entry.totalDelta * 100) / 100;
        return {
          muscleGroup: entry.muscleGroup,
          liftCount: entry.liftCount,
          avgPct: Math.round(entry.sumPct / entry.liftCount),
          totalDelta: roundedTotal,
          gainSummary:
            entry.weightLiftCount > 0
              ? `+${formatNumber(roundedTotal)} ${targetUnitLabel}`
              : '',
        };
      })
      .sort((a, b) => b.avgPct - a.avgPct || b.totalDelta - a.totalDelta);

    return { thisMonthSessions, countsByType, improvements, muscleGains };
  }, [sessions, exercises, sessionTypes, deltaMode, defaultUnit, t]);

  const kpis = [
    { label: t('stats.totalSessions'), value: sessions.length, accent: 'text-slate-900 dark:text-white', icon: 'fire', hero: false },
    { label: t('stats.thisMonth'), value: stats.thisMonthSessions, accent: 'text-amber-700 dark:text-amber-300', icon: 'lightning', hero: true },
    { label: t('stats.trackedLifts'), value: exercises.length, accent: 'text-slate-900 dark:text-white', icon: 'weight', hero: false },
    { label: t('stats.activePrGains'), value: stats.improvements.length, accent: 'text-amber-700 dark:text-amber-400', icon: 'trophy', hero: false },
  ];

  return (
    <div className="space-y-4 pb-[calc(5.5rem+var(--safe-bottom))]">
      {/* Clean Header (glassy-glassy Settings button + optional backup dot) */}
      <header className="flex items-center justify-between px-0.5 pt-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
          {t('stats.title')}
        </h1>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={t('stats.openSettings')}
          className="glass-chrome relative min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400 active:scale-[0.94] transition"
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

      {/* Glassy-glassy 2x2 KPI Grid */}
      <div className="grid grid-cols-2 gap-3">
        {kpis.map((kpi) =>
          kpi.hero ? (
            <div
              key={kpi.label}
              className="relative overflow-hidden rounded-3xl p-4 bg-amber-100/75 dark:bg-amber-500/22 backdrop-blur-2xl border border-amber-900/15 dark:border-amber-300/20 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(180,83,9,0.08),0_10px_28px_-10px_rgba(217,119,6,0.22),0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.14)]"
            >
              <DottedIcon
                name={kpi.icon}
                className="pointer-events-none absolute -right-2.5 top-1/2 -translate-y-1/2 w-[72px] h-[72px] text-amber-700/[0.13] dark:text-amber-300/[0.14] select-none"
              />
              <span className="relative z-10 text-[11px] font-semibold uppercase tracking-wider text-amber-800/85 dark:text-amber-200/85 block truncate">
                {kpi.label}
              </span>
              <div className="relative z-10 mt-1 font-dot text-[34px] leading-tight text-amber-700 dark:text-amber-300">
                {kpi.value}
              </div>
            </div>
          ) : (
            <div
              key={kpi.label}
              className="relative overflow-hidden rounded-3xl p-4 bg-white/72 dark:bg-zinc-900/72 backdrop-blur-2xl border border-slate-900/12 dark:border-white/12 shadow-[inset_0_1.5px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(15,23,42,0.05),0_10px_28px_-10px_rgba(15,23,42,0.13),0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              <DottedIcon
                name={kpi.icon}
                className="pointer-events-none absolute -right-2.5 top-1/2 -translate-y-1/2 w-[72px] h-[72px] text-slate-900/[0.06] dark:text-white/[0.07] select-none"
              />
              <span className="relative z-10 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block truncate">
                {kpi.label}
              </span>
              <div className={`relative z-10 mt-1 font-dot text-[34px] leading-tight ${kpi.accent}`}>
                {kpi.value}
              </div>
            </div>
          )
        )}
      </div>

      {/* 1. Monthly Sessions Stacked Dot-Matrix Chart */}
      <MonthlySessionsChart sessions={sessions} />

      {/* 2. Split Distribution Segmented Donut Chart */}
      <SplitDonutChart
        countsByType={stats.countsByType}
        totalSessions={sessions.length}
      />

      {/* 3. Muscle Groups with Most Improvement */}
      <MuscleImprovementCard
        muscleGains={stats.muscleGains}
        deltaMode={deltaMode}
      />

      {/* 4. Top PR Gains Visual Comparison Bars */}
      <TopPrBarsChart
        improvements={stats.improvements}
        deltaMode={deltaMode}
        onSelectExercise={onSelectExercise}
      />
    </div>
  );
}
