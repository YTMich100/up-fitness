import React from 'react';
import { DottedIcon } from './DottedIcon.jsx';
import { CheckIcon } from '../constants/glyphs.jsx';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Compact, live-animated visual preview of an active workout row
 * for Settings and the first-load Live Session Style picker.
 */
export const LiveModePreviewCard = React.memo(function LiveModePreviewCard({
  mode = 'exercise',
}) {
  const { t, tMuscle } = useI18n();
  const showBar = mode !== 'none';
  const barWidth = mode === 'sets' ? '67%' : '50%';
  const ratioText =
    mode === 'sets' ? t('preview.setsRatio') : t('preview.exercisesRatio');

  return (
    <div
      aria-hidden="true"
      className="rounded-2xl bg-white dark:bg-[#14171D] border border-slate-200/80 dark:border-white/8 p-3.5 shadow-[0_6px_18px_-12px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_22px_-12px_rgba(0,0,0,0.55)] overflow-hidden"
    >
      {/* Smoothly collapsible slim mini progress bar */}
      <div
        className={[
          'grid transition-all duration-200 ease-out',
          showBar ? 'grid-rows-[1fr] opacity-100 mb-3' : 'grid-rows-[0fr] opacity-0 mb-0',
        ].join(' ')}
      >
        <div className="overflow-hidden space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-semibold">
            <span className="tabular-nums text-slate-600 dark:text-slate-300">
              {ratioText}
            </span>
            <span className="tabular-nums text-cyan-700 dark:text-cyan-400">
              {mode === 'sets' ? '67%' : '50%'}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0891B2] dark:bg-cyan-400 transition-all duration-200 ease-out"
              style={{ width: barWidth }}
            />
          </div>
        </div>
      </div>

      {/* Exercise row preview */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-rose-500/10 dark:bg-rose-500/18 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <DottedIcon name="chest" className="w-4 h-4" />
          </span>

          <div className="min-w-0 space-y-1">
            <div className="text-[13px] font-bold text-slate-900 dark:text-white leading-none truncate">
              Incline Press
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="tabular-nums inline-flex items-center rounded-full bg-rose-500/12 dark:bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400 leading-none">
                85 kg
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300 leading-none">
                {tMuscle('Chest')}
              </span>
            </div>
          </div>
        </div>

        {/* Mode-specific right-hand control */}
        {mode === 'sets' && (
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-7 h-7 rounded-lg bg-[#0891B2] text-white flex items-center justify-center transition-all duration-200">
              <CheckIcon className="w-3.5 h-3.5" />
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#0891B2] text-white flex items-center justify-center transition-all duration-200">
              <CheckIcon className="w-3.5 h-3.5" />
            </span>
            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#222733] border border-slate-300/80 dark:border-white/15 text-slate-500 dark:text-slate-300 flex items-center justify-center text-[10px] font-bold tabular-nums">
              3
            </span>
          </div>
        )}

        {mode === 'exercise' && (
          <span className="w-8 h-8 rounded-full bg-[#0891B2] text-white flex items-center justify-center shrink-0 transition-all duration-200">
            <CheckIcon className="w-4 h-4" />
          </span>
        )}
      </div>
    </div>
  );
});
