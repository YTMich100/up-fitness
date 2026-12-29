import React, { useState, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard.jsx';
import { GlyphBadge } from '../components/GlyphBadge.jsx';
import { SessionTargetRow } from '../components/SessionTargetRow.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useI18n } from '../hooks/useI18n.jsx';
import { STORAGE_KEYS } from '../utils/storage.js';
import {
  BackIcon,
  CheckIcon,
  CloseIcon,
  EditIcon,
  ResetIcon,
  TrashIcon,
  PlusIcon,
} from '../constants/glyphs.jsx';
import {
  resolveSessionType,
  getTargetSpec,
  findLinkedExercise,
} from '../constants/workouts.js';

function formatElapsed(startedAt) {
  const secs = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  const hrs = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const rem = secs % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(rem)}` : `${pad(mins)}:${pad(rem)}`;
}

export function SessionView({
  activeSession,
  sessionTypes,
  exercises = [],
  deltaMode = 'start',
  liveSessionMode = 'exercise',
  onBack,
  onToggleSet,
  onResetSets,
  onUpdateNote,
  onFinish,
  onDiscard,
  onEditSplit,
  onQuickLogLift,
}) {
  const { t } = useI18n();
  const [elapsed, setElapsed] = useState(() =>
    activeSession ? formatElapsed(activeSession.startedAt) : '00:00'
  );
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [eHintDismissed, setEHintDismissed] = useLocalStorage(
    STORAGE_KEYS.eHintDismissed,
    false
  );

  useEffect(() => {
    if (!activeSession?.startedAt) return;
    setElapsed(formatElapsed(activeSession.startedAt));
    const interval = setInterval(() => {
      setElapsed(formatElapsed(activeSession.startedAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSession?.startedAt]);

  if (!activeSession) return null;

  const meta = resolveSessionType(activeSession.typeId, sessionTypes);
  const targets = meta.targets || [];
  const completedMap = activeSession.completedSets || {};

  const { totalSets, completedSets, totalExercises, completedExercises, hasMultiExercise } = targets.reduce(
    (acc, item) => {
      const isLinked = Boolean(findLinkedExercise(item.label, exercises));
      const spec = getTargetSpec(item, isLinked);
      acc.totalSets += spec.total;
      if (spec.isMulti) {
        acc.hasMultiExercise = true;
        acc.totalExercises += spec.exercisesCount;
        for (let eIdx = 0; eIdx < spec.exercisesCount; eIdx += 1) {
          const key = `${item.id}__m${eIdx + 1}`;
          const done = Math.min(spec.setsEach, Number(completedMap[key]) || 0);
          acc.completedSets += done;
          if (done >= spec.setsEach) acc.completedExercises += 1;
        }
      } else {
        acc.totalExercises += 1;
        const raw = Number(completedMap[item.id] ?? (isLinked ? completedMap[`${item.id}__m1`] : 0)) || 0;
        const done = Math.min(spec.total, raw);
        acc.completedSets += done;
        if (done >= spec.total) acc.completedExercises += 1;
      }
      return acc;
    },
    { totalSets: 0, completedSets: 0, totalExercises: 0, completedExercises: 0, hasMultiExercise: false }
  );

  const isExerciseMode = liveSessionMode === 'exercise';
  const isNoneMode = liveSessionMode === 'none';
  const showEHint = !eHintDismissed && liveSessionMode === 'sets' && hasMultiExercise;
  const progressTotal = isExerciseMode ? totalExercises : totalSets;
  const progressDone = isExerciseMode ? completedExercises : completedSets;
  const progressPct = progressTotal > 0 ? Math.round((progressDone / progressTotal) * 100) : 0;
  const isComplete = !isNoneMode && progressTotal > 0 && progressDone === progressTotal;

  const handleToggleSet = (targetKey, setIdx, exactCount) => {
    if (showEHint) setEHintDismissed(true);
    onToggleSet(targetKey, setIdx, exactCount);
  };

  const handleToggleExercise = (targetKey, targetSets, isDone) => {
    handleToggleSet(targetKey, 0, isDone ? 0 : targetSets);
  };

  const handleDiscard = () => {
    if (!confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    onDiscard();
  };

  return (
    <div className="pb-[calc(5.5rem+var(--safe-bottom))]">
      {/* Flush Sticky Frosted-Glass Progress Header (zero gap above top-0) */}
      <header
        className="sticky top-0 left-0 right-0 z-30 -mx-4 px-4 pb-3 bg-white/90 dark:bg-[#0B0D10]/85 backdrop-blur-2xl border-b border-slate-200/70 dark:border-white/10 shadow-[0_6px_20px_-14px_rgba(15,23,42,0.16)] space-y-2.5"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top, 0px))' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label={t('session.backHome')}
              className="glass-chrome w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-cyan-700 dark:hover:text-cyan-400 active:scale-[0.94] transition"
            >
              <BackIcon className="w-5 h-5" />
            </button>

            <GlyphBadge sessionType={meta} size="sm" />

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white truncate leading-tight">
                  {meta.name}
                </h1>
                {isComplete && (
                  <span
                    className={`tabular-nums px-1.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide shrink-0 ${meta.bg} ${meta.text}`}
                  >
                    {progressDone}/{progressTotal}
                  </span>
                )}
              </div>
              <span className="tabular-nums text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">
                {elapsed}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isNoneMode && progressTotal > 0 && (
              <button
                type="button"
                onClick={onResetSets}
                disabled={progressDone === 0}
                aria-label={t('session.resetSets')}
                title={t('session.resetSets')}
                className="glass-chrome w-9 h-9 rounded-full text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-400 disabled:opacity-35 flex items-center justify-center active:scale-[0.94] transition"
              >
                <ResetIcon className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onEditSplit(meta)}
              aria-label={t('session.editTargets')}
              title={t('session.editTargets')}
              className="glass-chrome w-9 h-9 rounded-full text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-400 flex items-center justify-center active:scale-95 active:translate-y-[2px] transition-all duration-150 ease-out"
            >
              <EditIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!isNoneMode && progressTotal > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                {progressDone}/{progressTotal}{' '}
                {isExerciseMode
                  ? (progressTotal === 1 ? t('session.exercise') : t('session.exercises'))
                  : (progressTotal === 1 ? t('common.set') : t('common.sets'))}
              </span>
              <span className="tabular-nums font-semibold text-cyan-700 dark:text-cyan-400">
                {progressPct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200/75 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full ${meta.bar} transition-all duration-200`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </header>

      <div className="space-y-4 pt-4">
        {/* Targets Checklist */}
        <GlassCard padding="p-4" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('session.targetsChecklist')}</h2>
            <span className="tabular-nums text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {isExerciseMode
                ? t('session.exercisesTotal', {
                    count: totalExercises,
                    unit: totalExercises === 1 ? t('session.exercise') : t('session.exercises'),
                  })
                : t('session.setsTotal', { count: totalSets, unit: totalSets === 1 ? t('common.set') : t('common.sets') })}
            </span>
          </div>

          {showEHint && (
            <button
              type="button"
              onClick={() => setEHintDismissed(true)}
              className={`w-full px-3.5 py-2.5 rounded-2xl border text-[11px] leading-snug font-semibold text-left flex items-start justify-between gap-2 active:scale-[0.99] transition ${meta.bg} ${meta.border} ${meta.text}`}
            >
              <span>{t('session.eHintLong')}</span>
              <CloseIcon className="w-3.5 h-3.5 opacity-75 shrink-0 mt-0.5" />
            </button>
          )}

          <hr className="divider-dotted" />

          {targets.length === 0 ? (
            <div className="text-center py-6 space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('session.noTargets', { name: meta.name })}
              </p>
              <button
                type="button"
                onClick={() => onEditSplit(meta)}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-semibold text-cyan-700 dark:text-cyan-300 active:scale-[0.97]"
              >
                <PlusIcon className="w-4 h-4" />
                <span>{t('session.addTargets')}</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-dashed divide-cyan-700/15 dark:divide-white/10">
              {targets.map((item) => (
                <SessionTargetRow
                  key={item.id}
                  item={item}
                  meta={meta}
                  completedMap={completedMap}
                  exercises={exercises}
                  deltaMode={deltaMode}
                  liveSessionMode={liveSessionMode}
                  onToggleSet={handleToggleSet}
                  onToggleExercise={handleToggleExercise}
                  onQuickLogLift={onQuickLogLift}
                />
              ))}
            </div>
          )}
        </GlassCard>

        {/* Session Note & Finish */}
        <GlassCard padding="p-4" className="space-y-3">
          <label
            htmlFor="active-session-note"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            {t('session.noteLabel')}{' '}
            <span className="font-normal normal-case text-slate-400">({t('common.optional')})</span>
          </label>
          <textarea
            id="active-session-note"
            rows={2}
            maxLength={240}
            value={activeSession.note || ''}
            onChange={(e) => onUpdateNote(e.target.value)}
            placeholder={t('session.notePlaceholder')}
            className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm resize-none"
          />

          <button
            type="button"
            onClick={() => onFinish({ note: activeSession.note })}
            className="cyan-cta w-full min-h-[52px] rounded-full text-[15px] font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <CheckIcon className="w-5 h-5" />
            <span>{t('session.finish')}</span>
          </button>

          <button
            type="button"
            onClick={handleDiscard}
            className={[
              'w-full min-h-[44px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition active:scale-[0.98]',
              confirmDiscard
                ? 'bg-rose-500 text-white border-rose-500'
                : 'bg-white dark:bg-[#1B1F28] text-rose-600 dark:text-rose-400 border-rose-200/80 dark:border-rose-500/30 hover:bg-rose-50/80 dark:hover:bg-rose-500/15',
            ].join(' ')}
          >
            <TrashIcon className="w-4 h-4" />
            <span>{confirmDiscard ? t('session.discardConfirm') : t('session.discard')}</span>
          </button>
        </GlassCard>
      </div>
    </div>
  );
}
