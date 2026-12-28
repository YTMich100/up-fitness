import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BottomSheet } from './BottomSheet.jsx';
import { StepProgress } from './StepProgress.jsx';
import { StepSlider } from './StepSlider.jsx';
import { MUSCLE_GROUPS } from '../constants/muscles.js';
import { hydrateSessionType } from '../constants/workouts.js';
import { ExerciseIconPicker } from './ExerciseIconPicker.jsx';
import { ExerciseNameAutocomplete } from './ExerciseNameAutocomplete.jsx';
import { LinkedSplitsAccordion } from './LinkedSplitsAccordion.jsx';
import { ExerciseUnitControls } from './ExerciseUnitControls.jsx';
import { SegmentedControl } from './SettingsControls.jsx';
import { getTodayISO } from '../utils/dates.js';
import { WEIGHT_INPUT_PROPS, sanitizeWeightInput } from '../utils/inputProps.js';
import { useI18n } from '../hooks/useI18n.jsx';
import {
  parseWeight,
  formatWeightDisplay,
  getLatestEntry,
  isWeightUnit,
  normalizeUnit,
} from '../utils/weight.js';

const WIZARD_STEPS = ['Exercise', 'Weight & Setup'];

export const ExerciseFormModal = React.memo(function ExerciseFormModal({
  open,
  onClose,
  sessionTypes = [],
  exercises = [],
  editingExercise = null,
  defaultUnit = 'Kg',
  onCreate,
  onUpdate,
}) {
  const { t, tMuscle } = useI18n();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('Chest');
  const [icon, setIcon] = useState('weight');
  const [splitIds, setSplitIds] = useState([]);
  const [weightRaw, setWeightRaw] = useState('');
  const [unit, setUnit] = useState('Kg');
  const [perSide, setPerSide] = useState(false);
  const [dateMode, setDateMode] = useState('today');
  const [date, setDate] = useState(getTodayISO());
  const [error, setError] = useState('');

  const editingRef = useRef(editingExercise);
  editingRef.current = editingExercise;
  const weightInputRef = useRef(null);
  const autoAdvanceRef = useRef(null);
  const unitTouchedRef = useRef(false);
  const editingId = editingExercise?.id || null;
  const resetKey = `${open}-${editingId || 'new'}`;

  const clearAutoAdvance = () => {
    if (autoAdvanceRef.current) {
      clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAutoAdvance();
  }, []);

  useEffect(() => {
    if (!open) {
      clearAutoAdvance();
      return;
    }
    clearAutoAdvance();
    const editing = editingRef.current;
    setStep(0);
    if (editing) {
      const latest = getLatestEntry(editing.history);
      setName(editing.name || '');
      setMuscleGroup(editing.muscleGroup || 'Chest');
      setIcon(editing.icon || 'weight');
      setSplitIds(Array.isArray(editing.splitIds) ? editing.splitIds : []);
      setWeightRaw(latest?.raw || '');
      setUnit(normalizeUnit(editing.unit, 'Kg'));
      setPerSide(Boolean(editing.perSide));
      setDateMode('custom');
      setDate(latest?.date || getTodayISO());
      unitTouchedRef.current = true;
    } else {
      setName('');
      setMuscleGroup('Chest');
      setIcon('weight');
      setSplitIds([]);
      setWeightRaw('');
      setUnit(defaultUnit === 'Lbs' ? 'Lbs' : 'Kg');
      setPerSide(false);
      setDateMode('today');
      setDate(getTodayISO());
      unitTouchedRef.current = false;
    }
    setError('');
  }, [open, editingId, defaultUnit]);

  const applyMuscleGroup = (nextGroup) => {
    setMuscleGroup(nextGroup);
    if (!editingExercise && !unitTouchedRef.current) {
      if (nextGroup === 'Cardio') {
        setUnit('min');
        setPerSide(false);
      } else {
        setUnit(defaultUnit === 'Lbs' ? 'Lbs' : 'Kg');
      }
    }
  };

  const handleSelectTemplate = (tpl) => {
    setName(tpl.name);
    setIcon(tpl.icon);
    applyMuscleGroup(tpl.muscleGroup);
    setError('');
    if (!editingExercise) {
      clearAutoAdvance();
      autoAdvanceRef.current = setTimeout(() => {
        setStep(1);
        setTimeout(() => weightInputRef.current?.focus(), 180);
      }, 320);
    }
  };

  const isWeight = isWeightUnit(unit);
  const parsedPreview = parseWeight(weightRaw);
  const displayPreview = parsedPreview.valid
    ? formatWeightDisplay(weightRaw, unit, perSide)
    : null;

  const hydratedSplits = useMemo(
    () => sessionTypes.map(hydrateSessionType),
    [sessionTypes]
  );

  const goNext = () => {
    if (!name.trim()) {
      setError('Enter an exercise name to continue.');
      return;
    }
    setError('');
    setStep(1);
  };

  const handleSave = () => {
    if (!name.trim()) {
      setStep(0);
      setError('Enter an exercise name to continue.');
      return;
    }

    if (editingExercise && onUpdate) {
      const res = onUpdate(editingExercise, {
        name,
        muscleGroup,
        icon,
        splitIds,
        weightRaw,
        unit,
        perSide,
      });
      if (res && !res.ok) {
        setError(res.error || 'Could not update exercise.');
        return;
      }
      onClose();
      return;
    }

    const res = onCreate({
      name,
      muscleGroup,
      icon,
      splitIds,
      weightRaw,
      unit,
      perSide,
      date: dateMode === 'today' ? getTodayISO() : date || getTodayISO(),
    });
    if (!res?.ok) {
      setError(res?.error || 'Could not save exercise.');
      return;
    }
    onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (step === 0) {
      goNext();
      return;
    }
    handleSave();
  };

  const step0Panel = (
    <div className="space-y-4">
      <ExerciseNameAutocomplete
        id="up_lift_x1"
        value={name}
        exercises={exercises}
        editingExerciseId={editingId}
        onChange={(nextVal) => {
          clearAutoAdvance();
          setName(nextVal);
          setError('');
        }}
        onSelectTemplate={handleSelectTemplate}
      />

      <ExerciseIconPicker
        value={icon}
        onChange={(nextIcon) => {
          clearAutoAdvance();
          setIcon(nextIcon);
        }}
      />

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          {t('exercise.muscleGroup')}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {MUSCLE_GROUPS.map((group) => {
            const selected = muscleGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => {
                  clearAutoAdvance();
                  applyMuscleGroup(group.id);
                }}
                className={[
                  'min-h-[34px] px-2.5 rounded-full text-xs font-semibold border transition-all duration-150 ease-out active:scale-95 outline-none focus:outline-none',
                  selected
                    ? 'rose-cta border-transparent'
                    : 'bg-slate-50 dark:bg-[#1B1F28] border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/12',
                ].join(' ')}
              >
                {tMuscle(group.id)}
              </button>
            );
          })}
        </div>
      </div>

      <LinkedSplitsAccordion
        splits={hydratedSplits}
        name={name}
        muscleGroup={muscleGroup}
        splitIds={splitIds}
        onChangeSplitIds={setSplitIds}
        resetKey={resetKey}
      />
    </div>
  );

  const step1Panel = (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="up_wt_x1"
            className="text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            {editingExercise
              ? isWeight
                ? t('exercise.latestWeight')
                : t('exercise.latestValue')
              : isWeight
                ? t('exercise.startingWeight')
                : t('exercise.startingValue')}
          </label>
          {displayPreview && (
            <span className="inline-flex items-baseline gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200/80 text-rose-700">
              <span className="tabular-nums font-bold text-xs">{displayPreview.value}</span>
              {displayPreview.perSideTag && (
                <span className="text-[10px] font-bold">
                  {displayPreview.perSideTag}
                </span>
              )}
              <span className="text-[10px] font-semibold">
                {displayPreview.unitLabel}
              </span>
            </span>
          )}
        </div>
        <input
          ref={weightInputRef}
          id="up_wt_x1"
          name="field_lift_val"
          {...WEIGHT_INPUT_PROPS}
          value={weightRaw}
          onChange={(e) => {
            setWeightRaw(sanitizeWeightInput(e.target.value));
            setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
          }}
          placeholder={isWeight ? t('exercise.weightPlaceholder') : t('exercise.valuePlaceholder')}
          className="glass-input glass-input-rose font-dot w-full min-h-[50px] rounded-2xl px-3.5 text-lg tracking-wide [&::-webkit-search-cancel-button]:hidden"
        />
      </div>

      <ExerciseUnitControls
        unit={unit}
        perSide={perSide}
        onSelectUnit={(nextUnit) => {
          unitTouchedRef.current = true;
          setUnit(nextUnit);
          if (!isWeightUnit(nextUnit)) setPerSide(false);
        }}
        onTogglePerSide={() => setPerSide((prev) => !prev)}
      />

      {!editingExercise && (
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('exercise.startDate')}
          </span>
          <p className="text-[11px] text-slate-400 mt-0.5 mb-2">
            {t('exercise.startDateHint')}
          </p>
          <SegmentedControl
            value={dateMode}
            onChange={(nextMode) => {
              setDateMode(nextMode);
              if (nextMode === 'today') setDate(getTodayISO());
            }}
            activeTextClass="text-rose-700 dark:text-rose-300"
            trackClass="bg-slate-100 dark:bg-black/35 border border-slate-200/80 dark:border-white/10"
            options={[
              { id: 'today', label: t('common.today') },
              { id: 'custom', label: t('common.custom') },
            ]}
          />

          {dateMode === 'custom' && (
            <div className="animate-flap-drop mt-2">
              <input
                id="ex-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="glass-input glass-input-rose tabular-nums w-full min-h-[46px] rounded-2xl px-3.5 text-sm"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      confirmOnClose
      confirmTitle={t('exercise.discardTitle')}
      confirmSubtitle={t('exercise.discardSub')}
      title={editingExercise ? t('exercise.editTitle') : t('exercise.addTitle')}
      scrollResetKey={step}
      headerExtra={
        <StepProgress
          steps={[t('exercise.stepExercise'), t('exercise.stepWeight')]}
          currentStep={step}
          resetKey={resetKey}
          accent="rose"
          onStepClick={(idx) => {
            if (idx > 0 && !name.trim()) {
              setError(t('exercise.errName'));
              return;
            }
            setError('');
            setStep(idx);
          }}
        />
      }
    >
      <div className="space-y-4">
        <StepSlider step={step} resetKey={resetKey} panels={[step0Panel, step1Panel]} />

        {error && (
          <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        {/* Distinctly keyed buttons prevent Next -> Save DOM mutation auto-submit bug */}
        <div className="flex items-center gap-2.5 pt-2">
          {step > 0 && (
            <button
              key="lift-back-btn"
              type="button"
              onClick={() => {
                setError('');
                setStep(0);
              }}
              className="min-h-[48px] px-5 rounded-full text-sm font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-white/15 active:scale-[0.98] transition"
            >
              {t('common.back')}
            </button>
          )}

          {step === 0 ? (
            <button
              key="lift-next-btn"
              type="button"
              onClick={goNext}
              className="rose-cta flex-1 min-h-[48px] rounded-full text-sm font-semibold active:scale-[0.98]"
            >
              {t('common.next')}
            </button>
          ) : (
            <button
              key="lift-save-btn"
              type="button"
              onClick={handleSave}
              className="rose-cta flex-1 min-h-[48px] rounded-full text-sm font-semibold active:scale-[0.98]"
            >
              {editingExercise ? t('common.saveChanges') : t('exercise.saveExercise')}
            </button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
});
