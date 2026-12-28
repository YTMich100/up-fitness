import React from 'react';
import { DottedIcon } from './DottedIcon.jsx';
import { CheckIcon } from '../constants/glyphs.jsx';
import { useI18n } from '../hooks/useI18n.jsx';

function CheckCircleButton({ checked, label, activeClass, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label} ${checked ? 'completed' : 'incomplete'}`}
      className={[
        'w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition-all duration-150 active:scale-[0.9] outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40',
        checked
          ? activeClass
          : 'bg-slate-100 dark:bg-white/10 text-slate-400 dark:text-slate-500 hover:bg-slate-200/80 dark:hover:bg-white/15',
      ].join(' ')}
    >
      <CheckIcon className={checked ? 'w-4.5 h-4.5' : 'w-4 h-4 opacity-50'} />
    </button>
  );
}

/**
 * Clean, borderless Live Session target row for `exercise` (1 check circle per exercise)
 * and `none` (reference-only list with zero checkboxes) modes.
 */
export function SessionExerciseRow({
  mode = 'exercise',
  item,
  spec,
  meta,
  linkedLift,
  weightDisplay,
  prBadge,
  completedMap,
  onToggleExercise,
  onQuickLogLift,
}) {
  const { t } = useI18n();
  const showCheck = mode === 'exercise';

  // Auto-linked lift (always 1 exercise)
  if (linkedLift) {
    const rawDone = Number(completedMap[item.id] ?? completedMap[`${item.id}__m1`]) || 0;
    const isDone = showCheck && rawDone >= spec.total;

    return (
      <div className="min-h-[54px] flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1">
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
                  isDone
                    ? 'text-slate-400 dark:text-slate-500 line-through'
                    : 'text-slate-900 dark:text-slate-100',
                ].join(' ')}
              >
                {linkedLift.name}
              </span>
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
            </span>
          </button>
        </div>

        {showCheck && (
          <CheckCircleButton
            checked={isDone}
            label={linkedLift.name}
            activeClass={meta.activeBg}
            onClick={() => onToggleExercise?.(item.id, spec.total, isDone)}
          />
        )}
      </div>
    );
  }

  // Multi-exercise muscle group target (e.g. 3x2 -> E1 & E2)
  if (spec.isMulti) {
    if (!showCheck) {
      return (
        <div className="min-h-[50px] flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className={`tabular-nums text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${meta.bg} ${meta.text}`}>
              {spec.setsEach}×{spec.exercisesCount}
            </span>
            <span className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 break-words">
              {item.label}
            </span>
          </div>
          <span className="tabular-nums text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
            {spec.exercisesCount} {t('session.exercises')} &middot; {t('session.setsEach', { count: spec.setsEach })}
          </span>
        </div>
      );
    }

    const doneCount = Array.from({ length: spec.exercisesCount }).reduce((acc, _, eIdx) => {
      const key = `${item.id}__m${eIdx + 1}`;
      return acc + ((Number(completedMap[key]) || 0) >= spec.setsEach ? 1 : 0);
    }, 0);
    const allDone = doneCount === spec.exercisesCount;

    return (
      <div className="min-h-[52px] flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className={`tabular-nums text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${meta.bg} ${meta.text}`}>
            {spec.setsEach}×{spec.exercisesCount}
          </span>
          <span
            className={[
              'text-[15px] font-semibold leading-snug line-clamp-2 break-words',
              allDone
                ? 'text-slate-400 dark:text-slate-500 line-through'
                : 'text-slate-900 dark:text-slate-100',
            ].join(' ')}
          >
            {item.label}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 flex-nowrap justify-end">
          {Array.from({ length: spec.exercisesCount }).map((_, eIdx) => {
            const key = `${item.id}__m${eIdx + 1}`;
            const isDone = (Number(completedMap[key]) || 0) >= spec.setsEach;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onToggleExercise?.(key, spec.setsEach, isDone)}
                aria-label={`${item.label} exercise ${eIdx + 1} ${isDone ? 'completed' : 'incomplete'}`}
                className={[
                  'w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition-all duration-150 active:scale-[0.9] outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40',
                  isDone
                    ? meta.activeBg
                    : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-white/15',
                ].join(' ')}
              >
                {isDone ? (
                  <CheckIcon className="w-4 h-4" />
                ) : (
                  <span className="tabular-nums text-xs font-bold">{eIdx + 1}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Single muscle group target
  const doneCount = Math.min(spec.total, Number(completedMap[item.id]) || 0);
  const isDone = showCheck && doneCount >= spec.total;

  return (
    <div className="min-h-[50px] flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <span className={`tabular-nums text-xs font-bold w-7 shrink-0 ${meta.text}`}>
          {spec.total}x
        </span>
        <span
          className={[
            'text-[15px] font-semibold leading-snug line-clamp-2 break-words',
            isDone
              ? 'text-slate-400 dark:text-slate-500 line-through'
              : 'text-slate-900 dark:text-slate-100',
          ].join(' ')}
        >
          {item.label}
        </span>
      </div>

      {showCheck && (
        <CheckCircleButton
          checked={isDone}
          label={item.label}
          activeClass={meta.activeBg}
          onClick={() => onToggleExercise?.(item.id, spec.total, isDone)}
        />
      )}
    </div>
  );
}
