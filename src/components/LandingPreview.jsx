import React from 'react';
import { PlusIcon } from '../constants/glyphs.jsx';
import { DottedIcon } from './DottedIcon.jsx';
import { HeroArrowMatrix } from './HeroArrowMatrix.jsx';

const TREND_POINTS = [
  { x: 12, y: 58 },
  { x: 64, y: 49 },
  { x: 118, y: 45 },
  { x: 170, y: 31 },
  { x: 224, y: 26 },
  { x: 276, y: 12 },
];

const TREND_POLYLINE = TREND_POINTS.map((p) => `${p.x},${p.y}`).join(' ');
const TREND_AREA = [
  `M ${TREND_POINTS[0].x} 70`,
  ...TREND_POINTS.map((p) => `L ${p.x} ${p.y}`),
  `L ${TREND_POINTS[TREND_POINTS.length - 1].x} 70`,
  'Z',
].join(' ');

export const LandingPreview = React.memo(function LandingPreview() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-[380px] mx-auto md:max-w-none space-y-3 select-none pointer-events-none"
    >
      {/* Total Sessions Hero Mockup */}
      <div className="relative overflow-hidden rounded-3xl px-5 py-4 space-y-3.5 bg-[#0891B2]/88 dark:bg-[#0891B2]/82 backdrop-blur-2xl text-white border border-cyan-300/35 dark:border-cyan-300/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_14px_32px_-12px_rgba(8,145,178,0.45)]">
        <HeroArrowMatrix />

        <div className="relative z-10 space-y-1.5">
          <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-white/85">
            TOTAL SESSIONS
          </span>
          <div className="font-dot text-[56px] leading-none text-white tracking-tight">
            42
          </div>
        </div>

        <div className="relative z-10 w-full min-h-[48px] rounded-full bg-white text-[#0891B2] text-[14px] font-bold tracking-tight shadow-sm flex items-center justify-center gap-2">
          <PlusIcon className="w-4.5 h-4.5 text-[#0891B2]" />
          <span>Log Session</span>
        </div>
      </div>

      {/* Mini Performance Trend Sparkline Card */}
      <div className="rounded-3xl p-4 bg-gradient-to-br from-white/90 via-white/85 to-rose-50/80 dark:from-zinc-900/90 dark:via-zinc-900/85 dark:to-rose-950/45 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_12px_28px_-14px_rgba(225,29,72,0.18)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_30px_-14px_rgba(0,0,0,0.65)] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              PERFORMANCE TREND
            </span>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-rose-500/12 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <DottedIcon name="chest" className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
                Incline Press
              </span>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="font-dot text-[22px] leading-none text-slate-900 dark:text-white">
              85 <span className="font-sans text-xs font-semibold text-slate-500 dark:text-slate-400">kg</span>
            </div>
            <span className="inline-flex mt-1 items-center rounded-full bg-rose-500/12 dark:bg-rose-500/20 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              +12.5 kg
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 288 74"
          className="w-full h-[68px] overflow-visible"
          fill="none"
        >
          <defs>
            <linearGradient id="upPreviewTrendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          <line x1="0" y1="22" x2="288" y2="22" stroke="currentColor" strokeDasharray="3 4" className="text-slate-200 dark:text-white/10" strokeWidth="1" />
          <line x1="0" y1="46" x2="288" y2="46" stroke="currentColor" strokeDasharray="3 4" className="text-slate-200 dark:text-white/10" strokeWidth="1" />
          <line x1="0" y1="70" x2="288" y2="70" stroke="currentColor" className="text-slate-200 dark:text-white/10" strokeWidth="1" />

          <path d={TREND_AREA} fill="url(#upPreviewTrendFill)" />
          <polyline
            points={TREND_POLYLINE}
            fill="none"
            stroke="#E11D48"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {TREND_POINTS.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r={idx === TREND_POINTS.length - 1 ? 4.5 : 3}
              fill={idx === TREND_POINTS.length - 1 ? '#E11D48' : '#FFFFFF'}
              stroke="#E11D48"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>
    </div>
  );
});
