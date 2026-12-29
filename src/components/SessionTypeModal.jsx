import React, { useEffect, useRef, useState } from 'react';
import { BottomSheet } from './BottomSheet.jsx';
import { StepProgress } from './StepProgress.jsx';
import { StepSlider } from './StepSlider.jsx';
import { SplitTargetsStep } from './SplitTargetsStep.jsx';
import { DottedIcon } from './DottedIcon.jsx';
import { SPLIT_DOTTED_ICONS, normalizeIconId } from '../constants/dottedIcons.js';
import {
  SESSION_ACCENTS,
  SESSION_ACCENT_MAP,
  RECOMMENDED_SPLIT_TEMPLATES,
} from '../constants/workouts.js';
import { TrashIcon } from '../constants/glyphs.jsx';
import { createId } from '../utils/storage.js';
import { NO_AUTOFILL_PROPS } from '../utils/inputProps.js';
import { useI18n } from '../hooks/useI18n.jsx';

const WIZARD_STEPS = ['Identity', 'Style', 'Targets'];

const SplitIconGrid = React.memo(function SplitIconGrid({
  selectedIcon,
  activeBgClass,
  onSelect,
}) {
  return (
    <div className="grid grid-rows-2 grid-flow-col auto-cols-[48px] gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
      {SPLIT_DOTTED_ICONS.map((item) => {
        const selected = selectedIcon === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            title={item.label}
            aria-label={item.label}
            aria-pressed={selected}
            className={[
              'w-12 h-12 rounded-2xl border flex items-center justify-center transition-all duration-150 ease-out active:scale-95 active:translate-y-[1px] outline-none focus:outline-none',
              selected
                ? activeBgClass
                : 'bg-slate-50 dark:bg-[#1B1F28] border-slate-200/70 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/12',
            ].join(' ')}
          >
            <DottedIcon name={item.id} className="w-6 h-6" />
          </button>
        );
      })}
    </div>
  );
});

export const SessionTypeModal = React.memo(function SessionTypeModal({
  open,
  onClose,
  editingType = null,
  exercises = [],
  onSave,
  onDelete,
}) {
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  const [label, setLabel] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [icon, setIcon] = useState('bolt');
  const [color, setColor] = useState('cyan');
  const [targets, setTargets] = useState([]);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const editingRef = useRef(editingType);
  editingRef.current = editingType;
  const editingId = editingType?.id || null;
  const resetKey = `${open}-${editingId || 'new'}`;

  useEffect(() => {
    if (!open) return;
    const editing = editingRef.current;
    setStep(0);
    if (editing) {
      setLabel(editing.name || editing.label || '');
      setSubtitle(editing.subtitle || '');
      setIcon(normalizeIconId(editing.icon, 'lightning'));
      setColor(editing.color || 'cyan');
      setTargets(
        Array.isArray(editing.targets)
          ? editing.targets.map((t) => ({ ...t }))
          : []
      );
    } else {
      setLabel('');
      setSubtitle('');
      setIcon('weight');
      setColor('cyan');
      setTargets([{ id: createId('tgt'), label: '', target: 3, machines: 1 }]);
    }
    setError('');
    setConfirmDelete(false);
  }, [open, editingId]);

  const applyTemplate = (template) => {
    setLabel(template.name);
    setSubtitle(template.subtitle);
    setIcon(template.icon);
    setColor(template.color);
    setTargets(
      template.targets.map((t) => ({
        id: createId('tgt'),
        label: t.label,
        target: t.target,
        machines: t.machines || 1,
        ...(t.setsPerMachine ? { setsPerMachine: t.setsPerMachine } : {}),
      }))
    );
    setError('');
  };

  const handleAddTarget = () => {
    setTargets((prev) => [
      ...prev,
      { id: createId('tgt'), label: '', target: 3, machines: 1 },
    ]);
  };

  const handleTargetChange = (id, patch) => {
    setTargets((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleRemoveTarget = (id) => {
    setTargets((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMoveTarget = (index, direction) => {
    setTargets((prev) => {
      const nextIndex = index + direction;
      if (index < 0 || index >= prev.length || nextIndex < 0 || nextIndex >= prev.length) {
        return prev;
      }
      const copy = prev.slice();
      [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
      return copy;
    });
  };

  const goNext = () => {
    if (step === 0 && !label.trim()) {
      setError('Enter a split name to continue.');
      return;
    }
    setError('');
    setStep((prev) => Math.min(2, prev + 1));
  };

  const handleSave = () => {
    if (!label.trim()) {
      setStep(0);
      setError('Enter a split name before saving.');
      return;
    }
    const res = onSave({
      id: editingType?.id,
      name: label,
      label,
      subtitle,
      icon,
      color,
      targets,
    });
    if (!res?.ok) {
      setError(res?.error || 'Could not save split.');
      return;
    }
    onClose();
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    if (step < 2) {
      goNext();
    } else {
      handleSave();
    }
  };

  const handleDelete = () => {
    if (!editingType || editingType.isDefault) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDelete?.(editingType.id);
    onClose();
  };

  const activeAccent =
    SESSION_ACCENTS.find((item) => item.id === color) || SESSION_ACCENTS[0];

  const step0Panel = (
    <div className="space-y-4">
      {!editingType && (
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            {t('split.recommended')}
          </span>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {RECOMMENDED_SPLIT_TEMPLATES.map((tpl) => {
              const tplAccent = SESSION_ACCENT_MAP[tpl.color] || SESSION_ACCENTS[0];
              return (
                <button
                  key={tpl.key}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className={[
                    'shrink-0 min-h-[44px] px-3 rounded-2xl border inline-flex items-center gap-2 transition active:scale-[0.95] outline-none focus:outline-none',
                    tplAccent.bg,
                    tplAccent.border,
                  ].join(' ')}
                >
                  <span className={tplAccent.glyph}>
                    <DottedIcon name={tpl.icon} className="w-[18px] h-[18px]" />
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                    {tpl.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <label
          htmlFor="up_split_x1"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
        >
          {t('split.nameLabel')}
        </label>
        <input
          id="up_split_x1"
          name="field_split_x1"
          type="search"
          {...NO_AUTOFILL_PROPS}
          value={label}
          maxLength={28}
          onChange={(e) => {
            setLabel(e.target.value);
            setError('');
          }}
          placeholder={t('split.namePlaceholder')}
          className="glass-input w-full min-h-[48px] rounded-2xl px-3.5 text-sm font-medium"
        />
      </div>

      <div>
        <label
          htmlFor="up_split_sub_x1"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
        >
          {t('split.subtitleLabel')}{' '}
          <span className="font-normal normal-case text-slate-400">({t('common.optional')})</span>
        </label>
        <input
          id="up_split_sub_x1"
          name="field_split_sub_x1"
          type="search"
          {...NO_AUTOFILL_PROPS}
          value={subtitle}
          maxLength={48}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder={t('split.subtitlePlaceholder')}
          className="glass-input w-full min-h-[46px] rounded-2xl px-3.5 text-sm"
        />
      </div>

      {editingType && !editingType.isDefault && onDelete && (
        <button
          type="button"
          onClick={handleDelete}
          className={[
            'w-full min-h-[44px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition active:scale-[0.98]',
            confirmDelete
              ? 'bg-rose-500 text-white border-rose-500'
              : 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100',
          ].join(' ')}
        >
          <TrashIcon className="w-4 h-4" />
          <span>
            {confirmDelete ? t('split.deleteConfirm') : t('split.deleteCustom')}
          </span>
        </button>
      )}
    </div>
  );

  const step1Panel = (
    <div className="space-y-5">
      <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/70 dark:border-white/10">
        <div
          className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${activeAccent.bg} ${activeAccent.border} ${activeAccent.glyph}`}
        >
          <DottedIcon name={icon} className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <div className="text-base font-bold text-slate-900 dark:text-white truncate">
            {label.trim() || t('split.defaultName')}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {subtitle.trim() || t('split.defaultSubtitle')}
          </div>
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          {t('split.dottedIcon')}
        </span>
        <SplitIconGrid
          selectedIcon={icon}
          activeBgClass={activeAccent.activeBg}
          onSelect={setIcon}
        />
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          {t('split.accentColor')}
        </span>
        <div className="flex items-center justify-between gap-2">
          {SESSION_ACCENTS.map((item) => {
            const selected = color === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setColor(item.id)}
                aria-label={item.label}
                aria-pressed={selected}
                className={[
                  'w-9 h-9 rounded-full flex items-center justify-center border-2 transition active:scale-[0.92] outline-none focus:outline-none',
                  selected ? 'border-slate-900 dark:border-white scale-105' : 'border-slate-200 dark:border-white/15',
                ].join(' ')}
              >
                <span className={`w-6 h-6 rounded-full ${item.swatch}`} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const step2Panel = (
    <SplitTargetsStep
      targets={targets}
      exercises={exercises}
      onAddTarget={handleAddTarget}
      onChangeTarget={handleTargetChange}
      onMoveTarget={handleMoveTarget}
      onRemoveTarget={handleRemoveTarget}
    />
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      confirmOnClose
      confirmTitle={t('split.discardTitle')}
      confirmSubtitle={t('split.discardSub')}
      title={
        editingType
          ? `${t('common.edit')} ${editingType.name || editingType.label}`
          : t('split.newTitle')
      }
      scrollResetKey={step}
      expandable={step === 2 ? 'gesture' : false}
      headerExtra={
        <StepProgress
          steps={[
            t('split.stepIdentity'),
            t('split.stepStyle'),
            t('split.stepTargets'),
          ]}
          currentStep={step}
          resetKey={resetKey}
          onStepClick={(idx) => {
            if (idx > 0 && !label.trim()) {
              setError(t('split.errName'));
              return;
            }
            setError('');
            setStep(idx);
          }}
        />
      }
    >
      <div className="space-y-4">
        <StepSlider
          step={step}
          resetKey={resetKey}
          panels={[step0Panel, step1Panel, step2Panel]}
        />

        {error && (
          <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        {/* Distinctly keyed buttons prevent Next -> Save DOM mutation auto-submit bug */}
        <div className="flex items-center gap-2.5 pt-2">
          {step > 0 && (
            <button
              key="split-back-btn"
              type="button"
              onClick={() => {
                setError('');
                setStep((prev) => Math.max(0, prev - 1));
              }}
              className="min-h-[48px] px-5 rounded-full text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200/80 active:scale-[0.98] transition"
            >
              {t('common.back')}
            </button>
          )}

          {step < 2 ? (
            <button
              key="split-next-btn"
              type="button"
              onClick={goNext}
              className="cyan-cta flex-1 min-h-[48px] rounded-full text-sm font-semibold active:scale-[0.98]"
            >
              {t('common.next')}
            </button>
          ) : (
            <button
              key="split-save-btn"
              type="button"
              onClick={handleSave}
              className="cyan-cta flex-1 min-h-[48px] rounded-full text-sm font-semibold active:scale-[0.98]"
            >
              {t('split.saveSplit')}
            </button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
});
