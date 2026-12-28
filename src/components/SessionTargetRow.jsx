import React from 'react';
import { DottedIcon } from './DottedIcon.jsx';
import { SessionExerciseRow } from './SessionExerciseRow.jsx';
import { CheckIcon } from '../constants/glyphs.jsx';
import { findLinkedExercise, getTargetSpec } from '../constants/workouts.js';
import {
  getLatestEntry,
  sortHistoryChronologically,
  formatWeightDisplay,
  formatDeltaBadge,
  parseWeight,
} from '../utils/weight.js';
import { getTodayISO } from '../utils/dates.js';

function getTodayPrBadge(linkedLift, deltaMode = 'start') {
  const sorted = sortHistoryChronologically(linkedLift.history || []);
  if (sorted.length < 2) return '';
  const today = getTodayISO();
  const latest = sorted[sorted.length - 1];
  if (latest.date !== today) return '';

  const baseline = deltaMode === 'last' ? sorted[sorted.length - 2] : sorted[0];
  const latestNum = parseWeight(latest.raw).numeric;
  const baseNum = parseWeight(baseline.raw).numeric;
  if (!Number.isFinite(latestNum) || !Number.isFinite(baseNum)) return '';
  const delta = Math.round((latestNum - baseNum) * 100) / 100;
  return delta > 0 ? formatDeltaBadge(delta, linkedLift.unit) : '';
}

function SetButton({ index, checked, label, className, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label} set ${index + 1} ${checked ? 'completed' : 'incomplete'}`}
      className={`h-9 rounded-xl flex items-center justify-center transition-all duration-150 active:scale-[0.9] outline-none focus:outline-none focus-visible:ring-2 ${className}`}
    >
      {checked ? (
        <CheckIcon className="w-4 h-4" />
      ) : (
        <span className="tabular-nums text-xs font-bold">{index + 1}</span>
      )}
    </button>
  );
}

/**
 * Renders one split target inside Live Session:
 * - Multi-exercise pods labeled E1–E4 with ✓ Done completion badges
 * - Auto-linked tracked lifts with dotted icon, tappable title, and quick weight pill
 */
export function SessionTargetRow({
  item,
  meta,
  completedMap,
  exercises = [],
  deltaMode = 'start',
  liveSessionMode = 'exercise',
  onToggleSet,
  onToggleExercise,
  onQuickLogLift,
}) {
  const linkedLift = findLinkedExercise(item.label, exercises);
  const spec = getTargetSpec(item, Boolean(linkedLift));
  const latestWeight = linkedLift ? getLatestEntry(linkedLift.history) : null;
  const weightDisplay = linkedLift
    ? formatWeightDisplay(latestWeight?.raw || '0', linkedLift.unit, linkedLift.perSide)
    : null;
  const prBadge = linkedLift ? getTodayPrBadge(linkedLift, deltaMode) : '';

  if (liveSessionMode !== 'sets') {
    return (
      <SessionExerciseRow
        mode={liveSessionMode}
        item={item}
        spec={spec}
        meta={meta}
        linkedLift={linkedLift}
        weightDisplay={weightDisplay}
        prBadge={prBadge}
        completedMap={completedMap}
        onToggleExercise={onToggleExercise}
        onQuickLogLift={onQuickLogLift}
      />
    );
  }

  // Auto-linked lifts: plain inline weight on line 1, right-aligned square w-9 checkboxes on line 2
  if (linkedLift) {
    const rawDone = Number(completedMap[item.id] ?? completedMap[`${item.id}__m1`]) || 0;
    const doneCount = Math.min(spec.total, rawDone);
    const rowDone = doneCount === spec.total;
    const inlineWeight = (
      <span className="ml-2 inline-flex items-baseline gap-1.5 whitespace-nowrap tabular-nums text-xs font-bold text-rose-600 dark:text-rose-400 group-hover:text-rose-700 transition-colors">
        <span>
          {weightDisplay.value}
          {weightDisplay.perSideTag ? ` ${weightDisplay.perSideTag}` : ''}{' '}
          {weightDisplay.unitLabel.toLowerCase()}
        </span>
        {prBadge && (
          <span className="text-[11px] font-bold text-rose-500 dark:text-rose-300">
            {prBadge}
          </span>
        )}
      </span>
    );

    return (
      <div className="py-3 first:pt-1 last:pb-1 space-y-2.5">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="tabular-nums text-xs font-bold text-rose-700 dark:text-rose-400 w-7 shrink-0">
              {spec.total}x
            </span>
            <button
              type="button"
              onClick={() => onQuickLogLift?.(linkedLift)}
              aria-label={`Log weight for ${linkedLift.name}`}
              className="flex items-center gap-2 min-w-0 flex-1 text-left group outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 rounded-xl"
            >
              <span className="w-7 h-7 rounded-xl bg-rose-500/10 dark:bg-rose-500/18 border border-rose-200/75 dark:border-rose-500/25 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 group-active:scale-[0.94] transition-transform">
                <DottedIcon name={linkedLift.icon || 'dumbbell'} className="w-4 h-4" />
              </span>
              <span className="min-w-0 flex-1 leading-snug break-words">
                <span
                  className={[
                    'text-[15px] font-semibold group-hover:text-rose-700 dark:group-hover:text-rose-400 transition-colors',
                    rowDone ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-900 dark:text-slate-100',
                  ].join(' ')}
                >
                  {linkedLift.name}
                </span>
                {inlineWeight}
              </span>
            </button>
          </div>

          <span className="tabular-nums text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
            {doneCount}/{spec.total}
          </span>
        </div>

        <div
          className={`rounded-2xl border px-2.5 py-2 flex items-center justify-end ${
            spec.total >= 7 ? 'gap-1' : 'gap-1.5'
          } flex-nowrap w-full overflow-x-auto no-scrollbar transition-colors duration-150 ${
            rowDone
              ? `${meta.bg} ${meta.border}`
              : 'bg-slate-50/75 dark:bg-[#1B1F28] border-slate-200/80 dark:border-white/8'
          }`}
        >
          {Array.from({ length: spec.total }).map((_, idx) => {
            const checked = idx < doneCount;
            return (
              <SetButton
                key={idx}
                index={idx}
                checked={checked}
                label={linkedLift.name}
                onClick={() => onToggleSet(item.id, idx)}
                className={`w-9 shrink-0 border-[1.5px] focus-visible:ring-slate-400/50 ${
                  checked
                    ? `${meta.activeBg} shadow-xs`
                    : 'bg-slate-50/90 dark:bg-[#222733] border-slate-300 dark:border-white/15 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#2A303E] hover:text-slate-700 dark:hover:text-white'
                }`}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (spec.isMulti) {
    let rowTotalDone = 0;
    const exercisePods = Array.from({ length: spec.exercisesCount }).map((_, eIdx) => {
      const key = `${item.id}__m${eIdx + 1}`;
      const done = Math.min(spec.setsEach, Number(completedMap[key]) || 0);
      rowTotalDone += done;
      return {
        key,
        label: `E${eIdx + 1}`,
        done,
      };
    });
    const rowDone = rowTotalDone === spec.total;

    return (
      <div className="py-3 first:pt-1 last:pb-1 space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`tabular-nums text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${meta.bg} ${meta.text}`}>
              {spec.setsEach}×{spec.exercisesCount}
            </span>
            <span
              className={[
                'text-[15px] font-bold leading-snug line-clamp-2 break-words',
                rowDone ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-900 dark:text-slate-100',
              ].join(' ')}
            >
              {item.label}
            </span>
          </div>
          <span className="tabular-nums text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
            {rowTotalDone}/{spec.total}
          </span>
        </div>

        <div className={`grid gap-2 ${spec.setsEach >= 4 ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {exercisePods.map((pod) => {
            const isPodDone = pod.done === spec.setsEach;
            return (
              <div
                key={pod.key}
                className={`rounded-2xl px-2.5 py-2 flex flex-col gap-1.5 border-[1.5px] transition-colors duration-150 ${
                  isPodDone
                    ? `${meta.bg} ${meta.border}`
                    : 'bg-white/90 dark:bg-[#1A1E26] border-slate-200/90 dark:border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold tracking-wider ${
                      isPodDone ? meta.text : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {pod.label}
                  </span>
                  {isPodDone ? (
                    <span
                      className={`tabular-nums inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${meta.activeBg}`}
                    >
                      {pod.done}/{spec.setsEach}
                    </span>
                  ) : (
                    <span className="tabular-nums text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      {pod.done}/{spec.setsEach}
                    </span>
                  )}
                </div>
                <div
                  className={`flex items-center ${
                    spec.setsEach >= 7 ? 'gap-1' : 'gap-1.5'
                  } flex-nowrap overflow-x-auto no-scrollbar`}
                >
                  {Array.from({ length: spec.setsEach }).map((_, idx) => {
                    const checked = idx < pod.done;
                    return (
                      <SetButton
                        key={idx}
                        index={idx}
                        checked={checked}
                        label={`${item.label} ${pod.label}`}
                        onClick={() => onToggleSet(pod.key, idx)}
                        className={`flex-1 min-w-[26px] border-[1.5px] focus-visible:ring-slate-400/50 ${
                          checked
                            ? `${meta.activeBg} shadow-xs`
                            : 'bg-slate-50/90 dark:bg-[#222733] border-slate-300 dark:border-white/15 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#2A303E] hover:text-slate-700 dark:hover:text-white'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const doneCount = Math.min(spec.total, Number(completedMap[item.id]) || 0);
  const rowDone = doneCount === spec.total;

  if (spec.total >= 4) {
    return (
      <div className="py-3 first:pt-1 last:pb-1 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className={`tabular-nums text-xs font-bold w-7 shrink-0 ${meta.text}`}>
              {spec.total}x
            </span>
            <span
              className={[
                'text-[15px] font-semibold leading-snug line-clamp-2 break-words',
                rowDone ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-900 dark:text-slate-100',
              ].join(' ')}
            >
              {item.label}
            </span>
          </div>
          <span className="tabular-nums text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
            {doneCount}/{spec.total}
          </span>
        </div>

        <div
          className={`flex items-center ${
            spec.total >= 7 ? 'gap-1' : 'gap-1.5'
          } flex-nowrap w-full overflow-x-auto no-scrollbar`}
        >
          {Array.from({ length: spec.total }).map((_, idx) => {
            const checked = idx < doneCount;
            return (
              <SetButton
                key={idx}
                index={idx}
                checked={checked}
                label={item.label}
                onClick={() => onToggleSet(item.id, idx)}
                className={`flex-1 min-w-[26px] border-[1.5px] focus-visible:ring-slate-400/50 ${
                  checked
                    ? `${meta.activeBg} shadow-xs`
                    : 'bg-slate-50/90 dark:bg-[#222733] border-slate-300 dark:border-white/15 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#2A303E] hover:text-slate-700 dark:hover:text-white'
                }`}
              />
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[52px] flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <span className={`tabular-nums text-xs font-bold w-7 shrink-0 ${meta.text}`}>
          {spec.total}x
        </span>
        <span
          className={[
            'text-[15px] font-semibold leading-snug line-clamp-2 break-words',
            rowDone ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-900 dark:text-slate-100',
          ].join(' ')}
        >
          {item.label}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 flex-nowrap justify-end">
        {Array.from({ length: spec.total }).map((_, idx) => {
          const checked = idx < doneCount;
          return (
            <SetButton
              key={idx}
              index={idx}
              checked={checked}
              label={item.label}
              onClick={() => onToggleSet(item.id, idx)}
              className={`w-9 border-[1.5px] focus-visible:ring-slate-400/50 ${
                checked
                  ? `${meta.activeBg} shadow-xs`
                  : 'bg-slate-50/90 dark:bg-[#222733] border-slate-300 dark:border-white/15 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#2A303E] hover:text-slate-700 dark:hover:text-white'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
