import React, { useEffect, useRef, useState } from 'react';
import { BottomSheet } from './BottomSheet.jsx';
import { DottedIcon } from './DottedIcon.jsx';
import {
  getLatestEntry,
  formatWeightDisplay,
  adjustWeightString,
  getUnitSteps,
  isWeightUnit,
} from '../utils/weight.js';
import { getTodayISO, formatFullDate } from '../utils/dates.js';
import { WEIGHT_INPUT_PROPS, sanitizeWeightInput } from '../utils/inputProps.js';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Compact quick weight logger triggered directly from a linked lift's weight pill
 * inside Live Session so weights update in place with zero inline checklist clutter.
 */
export const QuickWeightSheet = React.memo(function QuickWeightSheet({
  open,
  exercise,
  onClose,
  onLogWeight,
}) {
  const { lang, t } = useI18n();
  const [weightInput, setWeightInput] = useState('');
  const [error, setError] = useState('');

  const lastExerciseRef = useRef(exercise);
  if (exercise) lastExerciseRef.current = exercise;
  const activeExercise = exercise || lastExerciseRef.current;

  useEffect(() => {
    if (!open || !exercise) return;
    const latest = getLatestEntry(exercise.history);
    setWeightInput(latest?.raw || '');
    setError('');
  }, [open, exercise?.id]);

  if (!activeExercise) return null;

  const latest = getLatestEntry(activeExercise.history);
  const isWeight = isWeightUnit(activeExercise.unit);
  const unitSteps = getUnitSteps(activeExercise.unit);
  const display = formatWeightDisplay(
    latest?.raw || '0',
    activeExercise.unit,
    activeExercise.perSide
  );
  const todayISO = getTodayISO();

  const handleStep = (step) => {
    setWeightInput((prev) => adjustWeightString(prev || latest?.raw || '0', step));
    setError('');
  };

  const handleSubmit = (event) => {
    event?.preventDefault?.();
    const res = onLogWeight(activeExercise.id, {
      weightRaw: weightInput,
      date: todayISO,
    });
    if (!res?.ok) {
      setError(res?.error || 'Invalid weight value.');
      return;
    }
    setError('');
    onClose();
  };

  return (
    <BottomSheet
      open={open && Boolean(exercise)}
      onClose={onClose}
      title={activeExercise.name}
      titleLeading={
        <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-200/70 flex items-center justify-center text-rose-600 shrink-0">
          <DottedIcon name={activeExercise.icon || 'dumbbell'} className="w-5 h-5" />
        </div>
      }
      subtitle={t('detail.currentSubtitle', {
        value: `${display.value}${display.perSideTag ? ` ${display.perSideTag}` : ''} ${display.unitLabel}`,
      })}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {isWeight ? t('detail.logTodayWeight') : t('detail.logTodayEntry')}
          </span>
          <span className="tabular-nums text-[11px] font-medium text-slate-400">
            {formatFullDate(todayISO, lang)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <input
            name="field_lift_val_quick"
            {...WEIGHT_INPUT_PROPS}
            value={weightInput}
            onChange={(e) => {
              setWeightInput(sanitizeWeightInput(e.target.value));
              setError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            placeholder={isWeight ? '50 or 15-20' : '30'}
            className="glass-input glass-input-rose font-dot flex-1 min-w-0 min-h-[52px] rounded-2xl px-4 text-2xl tracking-wide [&::-webkit-search-cancel-button]:hidden"
          />
          <span className="shrink-0 text-sm font-bold text-slate-500 pr-1">
            {display.perSideTag ? `${display.perSideTag} ` : ''}
            {display.unitLabel}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {unitSteps.map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => handleStep(step)}
              className="min-h-[44px] rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/10 text-xs font-bold tabular-nums text-slate-800 dark:text-slate-200 hover:border-rose-300 hover:text-rose-700 dark:hover:text-rose-400 active:scale-[0.95] transition"
            >
              {step > 0 ? `+${step}` : step}
            </button>
          ))}
        </div>

        {error && (
          <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          className="rose-cta w-full min-h-[50px] rounded-full text-sm font-semibold active:scale-[0.98]"
        >
          {isWeight ? t('detail.logWeightBtn') : t('detail.logEntryBtn')}
        </button>
      </div>
    </BottomSheet>
  );
});
