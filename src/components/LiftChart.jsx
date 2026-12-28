import React, { useMemo, useState, useEffect } from 'react';
import {
  sortHistoryChronologically,
  parseWeight,
  formatNumber,
  calculateDelta,
  formatDeltaBadge,
  getLatestEntry,
} from '../utils/weight.js';
import { formatShortDate } from '../utils/dates.js';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Lightweight custom SVG progression line + dot-matrix scatter chart.
 * Handles single-entry baselines and flat-weight series without division by zero.
 */
export const LiftChart = React.memo(function LiftChart({
  history = [],
  unit = 'Kg',
  accentColor = '#E11D48',
  height = 132,
}) {
  const { lang, t } = useI18n();
  const points = useMemo(() => {
    const sorted = sortHistoryChronologically(history);
    return sorted
      .map((entry) => {
        const parsed = parseWeight(entry.raw);
        if (!parsed.valid) return null;
        return {
          id: entry.id,
          date: entry.date,
          raw: entry.raw,
          value: parsed.numeric,
        };
      })
      .filter(Boolean);
  }, [history]);

  if (points.length === 0) {
    return (
      <p className="text-xs text-slate-500 text-center py-6">
        No weight entries yet.
      </p>
    );
  }

  const width = 320;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const values = points.map((p) => p.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const span = rawMax - rawMin;
  const yMin = span === 0 ? Math.max(0, rawMin - 5) : rawMin - span * 0.16;
  const yMax = span === 0 ? rawMax + 5 : rawMax + span * 0.16;
  const yRange = Math.max(1, yMax - yMin);

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? padL + plotW / 2
        : padL + (idx / (points.length - 1)) * plotW;
    const y = padT + plotH - ((pt.value - yMin) / yRange) * plotH;
    return { ...pt, x, y };
  });

  const linePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPath =
    coords.length > 1
      ? [
          `M ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)}`,
          ...coords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`),
          `L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)}`,
          'Z',
        ].join(' ')
      : '';

  const maxIdx = coords.reduce(
    (best, c, i) => (c.value >= coords[best].value ? i : best),
    0
  );

  const midY = padT + plotH / 2;
  const midVal = (rawMin + rawMax) / 2;
  const firstLabel = formatShortDate(points[0].date, lang);
  const lastLabel = formatShortDate(points[points.length - 1].date, lang);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block overflow-visible"
        role="img"
        aria-label={`Weight progression chart in ${unit}`}
      >
        {/* Subtle horizontal dotted reference lines */}
        {[padT, midY, padT + plotH].map((yPos, i) => (
          <line
            key={i}
            x1={padL}
            y1={yPos}
            x2={width - padR}
            y2={yPos}
            stroke="rgba(100, 116, 139, 0.2)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
        ))}

        {/* Y-axis min / mid / max labels */}
        <text
          x={padL - 6}
          y={padT + 3}
          textAnchor="end"
          fill="#64748B"
          fontSize="9"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        >
          {formatNumber(rawMax)}
        </text>
        {span > 0 && (
          <text
            x={padL - 6}
            y={midY + 3}
            textAnchor="end"
            fill="#94A3B8"
            fontSize="8.5"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
          >
            {formatNumber(midVal)}
          </text>
        )}
        <text
          x={padL - 6}
          y={padT + plotH + 3}
          textAnchor="end"
          fill="#64748B"
          fontSize="9"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        >
          {formatNumber(rawMin)}
        </text>

        {/* Soft translucent area fill */}
        {areaPath && (
          <path d={areaPath} fill={accentColor} fillOpacity="0.12" />
        )}

        {/* Progression line */}
        {coords.length > 1 && (
          <polyline
            fill="none"
            stroke={accentColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={linePoints}
          />
        )}

        {/* Dot-matrix data points */}
        {coords.map((c, idx) => {
          const isHighlight = idx === maxIdx || idx === coords.length - 1;
          return (
            <g key={c.id || idx}>
              {isHighlight && (
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="6.5"
                  fill={accentColor}
                  fillOpacity="0.18"
                />
              )}
              <circle
                cx={c.x}
                cy={c.y}
                r={isHighlight ? 3.8 : 2.8}
                fill={isHighlight ? accentColor : '#FFFFFF'}
                stroke={accentColor}
                strokeWidth="2"
              />
            </g>
          );
        })}

        {/* X-axis start -> latest date labels */}
        <text
          x={padL}
          y={height - 6}
          textAnchor="start"
          fill="#64748B"
          fontSize="9"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        >
          {firstLabel}
        </text>
        {points.length > 1 && (
          <text
            x={width - padR}
            y={height - 6}
            textAnchor="end"
            fill="#64748B"
            fontSize="9"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
          >
            {lastLabel}
          </text>
        )}
      </svg>

      {points.length === 1 && (
        <p className="text-[11px] font-medium text-slate-500 text-center mt-1">
          {t('lifts.trendEmpty')}
        </p>
      )}
    </div>
  );
});

/**
 * Compact overview card on top of LiftsView allowing quick trend preview
 * across tracked exercises.
 */
export const LiftsOverviewChart = React.memo(function LiftsOverviewChart({ exercises = [], deltaMode = 'start' }) {
  const { t } = useI18n();
  const defaultId = useMemo(() => {
    if (exercises.length === 0) return null;
    const scored = [...exercises].sort((a, b) => {
      const lenDiff = b.history.length - a.history.length;
      if (lenDiff !== 0) return lenDiff;
      const dA = calculateDelta(a.history, deltaMode).delta;
      const dB = calculateDelta(b.history, deltaMode).delta;
      return dB - dA;
    });
    return scored[0].id;
  }, [exercises, deltaMode]);

  const [selectedId, setSelectedId] = useState(defaultId);

  useEffect(() => {
    if (!selectedId || !exercises.some((ex) => ex.id === selectedId)) {
      setSelectedId(defaultId);
    }
  }, [exercises, selectedId, defaultId]);

  if (exercises.length === 0) return null;

  const current = exercises.find((ex) => ex.id === selectedId) || exercises[0];
  const latest = getLatestEntry(current.history);
  const deltaInfo = calculateDelta(current.history, deltaMode);
  const badge = deltaInfo.isPositive
    ? formatDeltaBadge(deltaInfo.delta, current.unit)
    : '';

  return (
    <div className="rounded-3xl p-4 space-y-3 bg-gradient-to-br from-white/85 via-white/80 to-rose-50/75 dark:from-zinc-900/85 dark:via-zinc-900/80 dark:to-rose-950/40 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_10px_28px_-12px_rgba(225,29,72,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_28px_-12px_rgba(0,0,0,0.55)]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
            {t('lifts.performanceTrend')}
          </span>
          <div className="flex items-baseline gap-2 mt-0.5 flex-wrap">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {current.name}
            </h2>
            {latest && (
              <span className="font-dot text-sm text-rose-600 dark:text-rose-400">
                {latest.raw} {String(current.unit || 'Kg').toLowerCase()}
              </span>
            )}
          </div>
        </div>
        {badge && (
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-rose-500/12 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 tabular-nums font-bold text-[11px]">
            {badge}
          </span>
        )}
      </div>

      {exercises.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {exercises.slice(0, 12).map((ex) => {
            const active = ex.id === current.id;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setSelectedId(ex.id)}
                className={[
                  'shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition outline-none focus:outline-none',
                  active
                    ? 'bg-rose-500 text-white border-rose-500'
                    : 'bg-slate-50 dark:bg-white/8 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/12',
                ].join(' ')}
              >
                {ex.name}
              </button>
            );
          })}
        </div>
      )}

      <LiftChart
        history={current.history}
        unit={current.unit}
        accentColor="#E11D48"
        height={118}
      />
    </div>
  );
});
