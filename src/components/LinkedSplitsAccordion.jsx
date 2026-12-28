import React, { useState } from 'react';
import { doesExerciseMatchSplit } from '../constants/workouts.js';
import { DottedIcon } from './DottedIcon.jsx';
import { ChevronIcon } from '../constants/glyphs.jsx';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Compact collapsible Linked Splits selector (defaults to Auto).
 * Expands only when manual split overrides are needed.
 */
export function LinkedSplitsAccordion({
  splits = [],
  name = '',
  muscleGroup = 'Chest',
  splitIds = [],
  onChangeSplitIds,
  resetKey,
}) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [prevKey, setPrevKey] = useState(resetKey);

  if (resetKey !== prevKey) {
    setPrevKey(resetKey);
    setIsOpen(false);
  }

  if (splits.length === 0) return null;

  const autoMatchedNames = splits
    .filter((split) => doesExerciseMatchSplit({ name, muscleGroup, splitIds: [] }, split))
    .map((split) => split.name);
  const manualNames = splits
    .filter((split) => splitIds.includes(split.id))
    .map((split) => split.name);

  const isAuto = splitIds.length === 0;
  const summaryText = isAuto
    ? autoMatchedNames.length > 0
      ? autoMatchedNames.join(', ')
      : t('common.none')
    : manualNames.join(', ');

  const toggleSplit = (id) => {
    onChangeSplitIds(
      splitIds.includes(id)
        ? splitIds.filter((item) => item !== id)
        : [...splitIds, id]
    );
  };

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
        {t('exercise.linkedSplits')}
      </span>

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="touch-manipulation w-full min-h-[44px] px-3.5 rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/10 hover:bg-slate-100/80 dark:hover:bg-[#232836] flex items-center justify-between gap-2 text-left transition active:scale-[0.99] outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/35"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={[
              'shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold',
              isAuto
                ? 'bg-slate-200/75 dark:bg-white/12 text-slate-700 dark:text-slate-200'
                : 'bg-rose-500/12 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300',
            ].join(' ')}
          >
            {isAuto ? t('common.auto') : t('common.manual')}
          </span>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
            {summaryText}
          </span>
        </div>
        <ChevronIcon
          className={[
            'w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200',
            isOpen ? 'rotate-180 text-rose-600' : '',
          ].join(' ')}
        />
      </button>

      {isOpen && (
        <div className="animate-flap-drop rounded-2xl bg-slate-50/80 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/10 p-3 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {splits.map((split) => {
              const selected = splitIds.includes(split.id);
              return (
                <button
                  key={split.id}
                  type="button"
                  onClick={() => toggleSplit(split.id)}
                  aria-pressed={selected}
                  className={[
                    'min-h-[36px] px-3 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition active:scale-[0.96] outline-none focus:outline-none',
                    selected
                      ? 'bg-rose-500/12 dark:bg-rose-500/20 border-rose-500/30 text-rose-900 dark:text-rose-200'
                      : 'bg-white dark:bg-[#14171D] border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10',
                  ].join(' ')}
                >
                  <span className={selected ? 'text-rose-600' : split.glyph}>
                    <DottedIcon name={split.icon} className="w-3.5 h-3.5" />
                  </span>
                  <span>{split.name}</span>
                </button>
              );
            })}
          </div>

          {!isAuto && (
            <button
              type="button"
              onClick={() => onChangeSplitIds([])}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200/80 active:scale-[0.96]"
            >
              {t('exercise.resetAuto')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
