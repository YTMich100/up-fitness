import React, { useState, useEffect, useRef } from 'react';
import { BottomSheet } from './BottomSheet.jsx';
import { DottedIcon } from './DottedIcon.jsx';
import { LiftChart } from './LiftChart.jsx';
import { EditIcon, TrashIcon, CheckIcon, CloseIcon } from '../constants/glyphs.jsx';
import {
  getLatestEntry,
  sortHistoryChronologically,
  calculateDelta,
  formatDeltaBadge,
  formatWeightDisplay,
  adjustWeightString,
  getUnitSteps,
  isWeightUnit,
} from '../utils/weight.js';
import { getTodayISO, formatFullDate } from '../utils/dates.js';
import { WEIGHT_INPUT_PROPS, sanitizeWeightInput } from '../utils/inputProps.js';
import { useI18n } from '../hooks/useI18n.jsx';

export const ExerciseDetailModal = React.memo(function ExerciseDetailModal({
  open,
  exercise,
  deltaMode,
  onChangeDeltaMode,
  onClose,
  onOpenEditExercise,
  onLogWeight,
  onUpdateEntry,
  onDeleteEntry,
  onDeleteExercise,
}) {
  const { lang, t, tMuscle } = useI18n();
  const [weightInput, setWeightInput] = useState('');
  const [logDate, setLogDate] = useState(getTodayISO());
  const [error, setError] = useState('');

  const [editingEntryId, setEditingEntryId] = useState(null);
  const [entryDraftRaw, setEntryDraftRaw] = useState('');
  const [entryDraftDate, setEntryDraftDate] = useState('');

  const [confirmDelete, setConfirmDelete] = useState(false);

  // Cache last non-null exercise so BottomSheet stays mounted during its 300ms close slide.
  const lastExerciseRef = useRef(exercise);
  if (exercise) {
    lastExerciseRef.current = exercise;
  }
  const activeExercise = exercise || lastExerciseRef.current;

  useEffect(() => {
    if (!open || !exercise) return;
    const latest = getLatestEntry(exercise.history);
    setWeightInput(latest?.raw || '');
    setLogDate(getTodayISO());
    setError('');
    setEditingEntryId(null);
    setConfirmDelete(false);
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
  const deltaInfo = calculateDelta(activeExercise.history, deltaMode);
  const badgeText = deltaInfo.isPositive
    ? formatDeltaBadge(deltaInfo.delta, activeExercise.unit)
    : '';
  const historyNewestFirst = sortHistoryChronologically(activeExercise.history).reverse();

  const handleStep = (step) => {
    setWeightInput((prev) => adjustWeightString(prev || latest?.raw || '0', step));
    setError('');
  };

  const handleLogSubmit = (event) => {
    event?.preventDefault?.();
    const res = onLogWeight(activeExercise.id, {
      weightRaw: weightInput,
      date: logDate || getTodayISO(),
    });
    if (!res?.ok) {
      setError(res?.error || (isWeight ? t('detail.errInvalidWeight') : t('detail.errInvalidValue')));
      return;
    }
    setError('');
    onClose();
  };

  const startEditEntry = (entry) => {
    setEditingEntryId(entry.id);
    setEntryDraftRaw(entry.raw);
    setEntryDraftDate(entry.date);
  };

  const saveEditEntry = (entryId) => {
    const res = onUpdateEntry(activeExercise.id, entryId, {
      weightRaw: entryDraftRaw,
      date: entryDraftDate,
    });
    if (!res?.ok) {
      setError(res?.error || 'Invalid weight.');
      return;
    }
    setEditingEntryId(null);
    setError('');
  };

  const handleDeleteExercise = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDeleteExercise(activeExercise.id);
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
      subtitle={`${tMuscle(activeExercise.muscleGroup)} · ${activeExercise.history.length} ${
        activeExercise.history.length === 1 ? t('common.entry') : t('common.entries')
      }`}
    >
      <div className="space-y-4">
        {/* Current readout + edit wizard button + delta mode toggle */}
        <div className="rounded-2xl bg-slate-50/90 dark:bg-[#1B1F28] border border-slate-200/70 dark:border-white/8 p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isWeight ? t('detail.currentWeight') : t('detail.currentValue')}
              </span>
              <div className="mt-1 flex items-baseline gap-1.5 text-slate-900 dark:text-white">
                <span className="font-dot text-4xl leading-none">{display.value}</span>
                {display.perSideTag && (
                  <span className="text-sm font-bold text-rose-600 dark:text-rose-400">{display.perSideTag}</span>
                )}
                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {display.unitLabel}
                </span>
              </div>
            </div>

            {onOpenEditExercise && (
              <button
                type="button"
                onClick={() => onOpenEditExercise(activeExercise)}
                aria-label="Edit exercise details, unit & (2×)"
                className="min-h-[40px] px-3 rounded-full bg-white dark:bg-white/8 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:text-rose-700 dark:hover:text-rose-400 inline-flex items-center gap-1.5 text-xs font-semibold active:scale-95 active:translate-y-[2px] transition-all duration-150 ease-out"
              >
                <EditIcon className="w-3.5 h-3.5" />
                <span>{t('common.edit')}</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            {badgeText ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 tabular-nums font-bold text-xs">
                {badgeText} {deltaMode === 'start' ? t('common.vsStart') : t('common.vsLast')}
              </span>
            ) : (
              <span className="text-xs font-medium text-slate-400">
                {deltaInfo.hasBaseline
                  ? t('detail.noIncrease', {
                      mode: deltaMode === 'start' ? t('common.vsStart') : t('common.vsLast'),
                    })
                  : isWeight
                    ? t('detail.logAnother')
                    : t('detail.logAnotherEntry')}
              </span>
            )}

            <div className="inline-flex rounded-full p-0.5 bg-slate-200/60 dark:bg-black/35">
              {[
                { id: 'start', label: t('common.vsStart') },
                { id: 'last', label: t('common.vsLast') },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeDeltaMode(opt.id)}
                  className={[
                    'px-2.5 py-1 rounded-full text-[11px] font-semibold transition',
                    deltaMode === opt.id
                      ? 'bg-white dark:bg-[#2A303E] text-rose-700 dark:text-rose-300 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400',
                  ].join(' ')}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <hr className="divider-dotted" />

          {/* Custom SVG Progression Chart */}
          <LiftChart
            history={activeExercise.history}
            unit={activeExercise.unit}
            accentColor="#E11D48"
            height={128}
          />
        </div>

        {/* Quick log entry form with date in header and unit-aware steppers beside input */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isWeight ? t('detail.logNewWeight') : t('detail.logNewEntry')}
            </span>
            <input
              type="date"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              aria-label="Entry log date"
              className="glass-input glass-input-rose tabular-nums min-h-[36px] rounded-xl px-2.5 text-xs font-medium w-[134px] shrink-0"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <input
              name="field_lift_val_log"
              {...WEIGHT_INPUT_PROPS}
              value={weightInput}
              onChange={(e) => {
                setWeightInput(sanitizeWeightInput(e.target.value));
                setError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleLogSubmit();
              }}
              placeholder={isWeight ? '50 or 15-20' : '30'}
              className="glass-input glass-input-rose font-dot flex-1 min-w-0 min-h-[48px] rounded-2xl px-3.5 text-lg [&::-webkit-search-cancel-button]:hidden"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              {unitSteps.map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => handleStep(step)}
                  className="min-h-[48px] min-w-[46px] px-2 rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/10 text-xs font-bold tabular-nums text-slate-800 dark:text-slate-200 hover:border-rose-300 hover:text-rose-700 dark:hover:text-rose-400 active:scale-[0.94] transition"
                >
                  {step > 0 ? `+${step}` : step}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleLogSubmit}
            className="rose-cta w-full min-h-[48px] rounded-full text-sm font-semibold active:scale-[0.98]"
          >
            {isWeight ? t('detail.logWeightBtn') : t('detail.logEntryBtn')}
          </button>
        </div>

        {/* Editable / deletable entry history */}
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            {isWeight ? t('detail.weightHistory') : t('detail.entryHistory')}
          </span>
          <div className="space-y-2">
            {historyNewestFirst.map((entry) => {
              const isEditing = editingEntryId === entry.id;
              const onlyEntry = activeExercise.history.length <= 1;
              return (
                <div
                  key={entry.id}
                  className="rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/70 dark:border-white/8 px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  {isEditing ? (
                    <div className="flex items-center gap-1.5 flex-1">
                      <input
                        name="field_lift_val_edit"
                        {...WEIGHT_INPUT_PROPS}
                        value={entryDraftRaw}
                        onChange={(e) => setEntryDraftRaw(sanitizeWeightInput(e.target.value))}
                        className="glass-input glass-input-rose font-dot w-24 min-h-[38px] rounded-xl px-2.5 text-sm [&::-webkit-search-cancel-button]:hidden"
                      />
                      <input
                        type="date"
                        value={entryDraftDate}
                        onChange={(e) => setEntryDraftDate(e.target.value)}
                        className="glass-input glass-input-rose tabular-nums flex-1 min-w-0 min-h-[38px] rounded-xl px-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => saveEditEntry(entry.id)}
                        aria-label="Save entry"
                        className="min-h-[38px] min-w-[38px] rounded-xl bg-rose-600 text-white flex items-center justify-center"
                      >
                        <CheckIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingEntryId(null)}
                        aria-label="Cancel edit"
                        className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-200/80 text-slate-600 flex items-center justify-center"
                      >
                        <CloseIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1 text-slate-900 dark:text-white">
                          <span className="font-dot text-lg leading-none">{entry.raw}</span>
                          {activeExercise.perSide && (
                            <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">(2×)</span>
                          )}
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {String(activeExercise.unit || 'Kg').toLowerCase()}
                          </span>
                        </div>
                        <div className="tabular-nums text-[11px] text-slate-400 mt-0.5">
                          {formatFullDate(entry.date, lang)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditEntry(entry)}
                          aria-label="Edit weight entry"
                          className="min-h-[38px] min-w-[38px] rounded-xl text-slate-500 hover:bg-slate-200/60 hover:text-rose-700 flex items-center justify-center"
                        >
                          <EditIcon className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={onlyEntry}
                          onClick={() => onDeleteEntry(activeExercise.id, entry.id)}
                          aria-label="Delete weight entry"
                          title={onlyEntry ? 'Keep at least one entry' : 'Delete entry'}
                          className="min-h-[38px] min-w-[38px] rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Two-step delete exercise */}
        <button
          type="button"
          onClick={handleDeleteExercise}
          className={[
            'w-full min-h-[44px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition active:scale-[0.98]',
            confirmDelete
              ? 'bg-rose-500 text-white border-rose-500'
              : 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100',
          ].join(' ')}
        >
          <TrashIcon className="w-4 h-4" />
          <span>{confirmDelete ? t('detail.deleteConfirm') : t('detail.deleteExercise')}</span>
        </button>
      </div>
    </BottomSheet>
  );
});
