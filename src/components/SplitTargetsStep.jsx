import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  PlusIcon,
  TrashIcon,
  MoveUpIcon,
  MoveDownIcon,
} from '../constants/glyphs.jsx';
import { TargetLiftInput } from './TargetLiftInput.jsx';
import { DottedIcon } from './DottedIcon.jsx';
import { findLinkedExercise } from '../constants/workouts.js';
import { HAPTIC, triggerHaptic } from '../utils/haptics.js';
import { useI18n } from '../hooks/useI18n.jsx';

const FLIP_MS = 200;
const FLIP_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Step 3 of the Add/Edit Split wizard:
 * - Flexible muscle groups support 1–4 exercises (E1–E4) and sets per exercise.
 * - Combined autocomplete (Linked Lifts + canonical Muscle Groups).
 * - Smooth enter + scroll-into-view on Add Row, FLIP + pulse on reorder.
 */
export function SplitTargetsStep({
  targets = [],
  exercises = [],
  onAddTarget,
  onChangeTarget,
  onMoveTarget,
  onRemoveTarget,
}) {
  const { t } = useI18n();
  const [openRowId, setOpenRowId] = useState(null);
  const [justAddedId, setJustAddedId] = useState(null);
  const [movedId, setMovedId] = useState(null);
  const [removingMap, setRemovingMap] = useState({});

  const rowRefs = useRef(new Map());
  const rectsBeforeRef = useRef(null);
  const prevIdsRef = useRef(targets.map((t) => t.id));
  const addedTimerRef = useRef(null);
  const movedTimerRef = useRef(null);
  const removeTimersRef = useRef(new Map());

  useEffect(() => {
    const removeTimers = removeTimersRef.current;
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
      if (movedTimerRef.current) clearTimeout(movedTimerRef.current);
      removeTimers.forEach((timerId) => clearTimeout(timerId));
      removeTimers.clear();
    };
  }, []);

  const handleRemove = (id) => {
    if (removingMap[id]) return;
    triggerHaptic(HAPTIC.destructive);
    const height = rowRefs.current.get(id)?.offsetHeight || 110;
    setRemovingMap((prev) => ({ ...prev, [id]: { phase: 'start', height } }));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setRemovingMap((prev) =>
          prev[id] ? { ...prev, [id]: { phase: 'collapse', height: 0 } } : prev
        );
      });
    });
    const timerId = setTimeout(() => {
      removeTimersRef.current.delete(id);
      setRemovingMap((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      onRemoveTarget?.(id);
    }, 190);
    removeTimersRef.current.set(id, timerId);
  };

  // Detect newly added target rows -> subtle entrance + scroll into view
  useEffect(() => {
    const prevIds = prevIdsRef.current;
    const nextIds = targets.map((t) => t.id);
    if (nextIds.length > prevIds.length) {
      const added = nextIds.find((id) => !prevIds.includes(id));
      if (added) {
        setJustAddedId(added);
        if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
        addedTimerRef.current = setTimeout(() => setJustAddedId(null), 260);
        requestAnimationFrame(() => {
          rowRefs.current.get(added)?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        });
      }
    }
    prevIdsRef.current = nextIds;
  }, [targets]);

  // FLIP animation on reorder (↑ / ↓)
  useLayoutEffect(() => {
    const before = rectsBeforeRef.current;
    if (!before) return;
    rectsBeforeRef.current = null;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    rowRefs.current.forEach((el, id) => {
      const prevTop = before.get(id);
      if (prevTop === undefined || !el) return;
      const nextTop = el.getBoundingClientRect().top;
      const dy = prevTop - nextTop;
      if (Math.abs(dy) < 1) return;

      el.style.transition = 'none';
      el.style.transform = `translate3d(0, ${dy}px, 0)`;
      void el.offsetHeight;
      el.style.transition = `transform ${FLIP_MS}ms ${FLIP_EASE}`;
      el.style.transform = 'translate3d(0, 0, 0)';
    });
  }, [targets]);

  const handleMove = (index, direction) => {
    const movingRow = targets[index];
    if (!movingRow) return;
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= targets.length) return;

    const snapshot = new Map();
    rowRefs.current.forEach((el, id) => {
      if (el) snapshot.set(id, el.getBoundingClientRect().top);
    });
    rectsBeforeRef.current = snapshot;

    setMovedId(movingRow.id);
    if (movedTimerRef.current) clearTimeout(movedTimerRef.current);
    movedTimerRef.current = setTimeout(() => setMovedId(null), 440);

    onMoveTarget?.(index, direction);
  };
  const getRowCounts = (row, isLinked) => {
    if (isLinked) {
      const setsEach = Math.min(
        12,
        Math.max(1, Number(row.setsPerMachine) || Number(row.target) || 3)
      );
      return { count: 1, setsEach, total: setsEach };
    }
    const count = Math.min(4, Math.max(1, Number(row.machines) || 1));
    const setsEach =
      count >= 2
        ? Math.min(8, Math.max(1, Number(row.setsPerMachine) || 3))
        : Math.min(12, Math.max(1, Number(row.target) || 1));
    return { count, setsEach, total: count * setsEach };
  };

  const setExerciseCount = (row, nextCount) => {
    const clamped = Math.min(4, Math.max(1, nextCount));
    const { setsEach } = getRowCounts(row, false);
    if (clamped >= 2) {
      onChangeTarget(row.id, {
        machines: clamped,
        setsPerMachine: Math.min(8, setsEach),
        target: clamped * Math.min(8, setsEach),
      });
    } else {
      onChangeTarget(row.id, {
        machines: 1,
        setsPerMachine: undefined,
        target: Math.min(12, setsEach),
      });
    }
  };

  const setSetsEach = (row, nextSets, isLinked) => {
    const { count } = getRowCounts(row, isLinked);
    if (count >= 2) {
      const clamped = Math.min(8, Math.max(1, nextSets));
      onChangeTarget(row.id, {
        machines: count,
        setsPerMachine: clamped,
        target: count * clamped,
      });
    } else {
      const clamped = Math.min(12, Math.max(1, nextSets));
      onChangeTarget(row.id, {
        machines: 1,
        setsPerMachine: undefined,
        target: clamped,
      });
    }
  };

  const handleLabelChange = (row, nextLabel) => {
    const nextLinked = Boolean(findLinkedExercise(nextLabel, exercises));
    if (nextLinked && (Number(row.machines) || 1) > 1) {
      const { setsEach } = getRowCounts(row, true);
      onChangeTarget(row.id, {
        label: nextLabel,
        machines: 1,
        setsPerMachine: undefined,
        target: setsEach,
      });
      return;
    }
    onChangeTarget(row.id, { label: nextLabel });
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('targets.title')}
          </span>
          <button
            type="button"
            onClick={onAddTarget}
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-800 px-3 py-1.5 rounded-full bg-cyan-50 border border-cyan-200/80 active:scale-[0.96] transition"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>{t('targets.addRow')}</span>
          </button>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-500">
          {t('targets.hint')}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-slate-500 pt-0.5">
          <span className="inline-flex items-center gap-1">
            <DottedIcon name="check" className="w-3 h-3 text-[#0891B2] shrink-0" />
            <span>
              <strong className="font-semibold text-slate-700">{t('targets.legendMuscle')}</strong> {t('targets.legendMuscleNote')}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-slate-700">{t('targets.legendLift')}</strong> {t('targets.legendLiftNote')}
            </span>
          </span>
        </div>
      </div>

      {targets.length === 0 ? (
        <p className="text-xs text-slate-500 text-center py-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50">
          No targets yet. Tap &ldquo;Add Row&rdquo; to build a checklist.
        </p>
      ) : (
        <div className="space-y-2.5">
          {targets.map((row, index) => {
            const linkedLift = findLinkedExercise(row.label, exercises);
            const isLinked = Boolean(linkedLift);
            const { count, setsEach } = getRowCounts(row, isLinked);
            const isOpen = openRowId === row.id;
            const isEntering = justAddedId === row.id;
            const isMoved = movedId === row.id;
            const remState = removingMap[row.id];
            const isRemoving = Boolean(remState);
            const isCollapsing = remState?.phase === 'collapse';

            return (
              <div
                key={row.id}
                ref={(node) => {
                  if (node) rowRefs.current.set(row.id, node);
                  else rowRefs.current.delete(row.id);
                }}
                style={
                  isRemoving
                    ? { maxHeight: `${remState.height}px` }
                    : undefined
                }
                className={[
                  'relative rounded-2xl border p-3 space-y-2.5 will-change-transform',
                  isOpen ? 'z-20' : 'z-0',
                  isEntering ? 'animate-target-enter' : '',
                  isMoved ? 'animate-target-moved' : '',
                  isRemoving
                    ? `overflow-hidden pointer-events-none transition-all duration-[180ms] ease-out ${
                        isCollapsing
                          ? 'opacity-0 scale-[0.96] -translate-x-2 !py-0 !border-transparent !mt-0'
                          : 'opacity-100'
                      }`
                    : 'transition-colors',
                  isLinked
                    ? 'bg-rose-50/50 dark:bg-rose-500/12 border-rose-200/90 dark:border-rose-500/30'
                    : 'bg-slate-50 dark:bg-[#1B1F28] border-slate-200/80 dark:border-white/10',
                ].join(' ')}
              >
                {/* Row Label (combined autocomplete + inline indicator) + Reorder + Delete */}
                <div className="flex items-center gap-1.5">
                  <TargetLiftInput
                    value={row.label}
                    linkedLift={linkedLift}
                    exercises={exercises}
                    onChange={(val) => handleLabelChange(row, val)}
                    onOpenChange={(nextOpen) =>
                      setOpenRowId((cur) =>
                        nextOpen ? row.id : cur === row.id ? null : cur
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0}
                    aria-label="Move target up"
                    title="Move up"
                    className="w-8 h-9 rounded-xl bg-white dark:bg-[#14171D] border border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center active:scale-90 active:translate-y-[1px] transition-all duration-150 ease-out shrink-0"
                  >
                    <MoveUpIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === targets.length - 1}
                    aria-label="Move target down"
                    title="Move down"
                    className="w-8 h-9 rounded-xl bg-white dark:bg-[#14171D] border border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center active:scale-90 active:translate-y-[1px] transition-all duration-150 ease-out shrink-0"
                  >
                    <MoveDownIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(row.id)}
                    disabled={isRemoving}
                    aria-label="Remove target"
                    className="w-8 h-9 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center active:scale-90 active:translate-y-[1px] transition-all duration-150 ease-out shrink-0"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>

                {/* Locked single-exercise Sets bar for linked lifts vs Exercises + Sets steppers */}
                {isLinked ? (
                  <div className="rounded-xl bg-white dark:bg-[#14171D] border border-rose-200/80 dark:border-rose-500/30 px-3 py-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {t('targets.sets')}
                      </span>
                      <span className="tabular-nums text-[11px] font-medium text-rose-700 dark:text-rose-300">
                        {setsEach} {setsEach === 1 ? t('common.set') : t('common.sets')}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSetsEach(row, setsEach - 1, true)}
                        disabled={setsEach <= 1}
                        aria-label="Decrease sets"
                        className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-100 font-bold text-sm disabled:opacity-35 active:scale-[0.92]"
                      >
                        −
                      </button>
                      <span className="tabular-nums font-bold text-sm text-rose-700 dark:text-rose-300 w-5 text-center">
                        {setsEach}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSetsEach(row, setsEach + 1, true)}
                        disabled={setsEach >= 12}
                        aria-label="Increase sets"
                        className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-100 font-bold text-sm disabled:opacity-35 active:scale-[0.92]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-2">
                      <div className="rounded-xl bg-white dark:bg-[#14171D] border border-slate-200/70 dark:border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-1.5 min-w-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 truncate">
                          {t('targets.exercises')}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setExerciseCount(row, count - 1)}
                            disabled={count <= 1}
                            aria-label="Decrease exercises"
                            className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-100 font-bold text-sm disabled:opacity-35 active:scale-[0.92]"
                          >
                            −
                          </button>
                          <span className="tabular-nums font-bold text-sm text-slate-900 dark:text-white w-4 text-center">
                            {count}
                          </span>
                          <button
                            type="button"
                            onClick={() => setExerciseCount(row, count + 1)}
                            disabled={count >= 4}
                            aria-label="Increase exercises"
                            className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-100 font-bold text-sm disabled:opacity-35 active:scale-[0.92]"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="rounded-xl bg-white dark:bg-[#14171D] border border-slate-200/70 dark:border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-1.5 min-w-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 truncate">
                          {t('targets.sets')}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSetsEach(row, setsEach - 1, false)}
                            disabled={setsEach <= 1}
                            aria-label="Decrease sets per exercise"
                            className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-100 font-bold text-sm disabled:opacity-35 active:scale-[0.92]"
                          >
                            −
                          </button>
                          <span className="tabular-nums font-bold text-sm text-cyan-700 dark:text-cyan-300 w-4 text-center">
                            {setsEach}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSetsEach(row, setsEach + 1, false)}
                            disabled={setsEach >= (count >= 2 ? 8 : 12)}
                            aria-label="Increase sets per exercise"
                            className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-100 font-bold text-sm disabled:opacity-35 active:scale-[0.92]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {targets.some((row) => {
            const isLinked = Boolean(findLinkedExercise(row.label, exercises));
            return !isLinked && getRowCounts(row, false).count >= 2;
          }) && (
            <p className="text-[11px] leading-snug text-slate-500 px-1 pt-0.5">
              {t('session.eHintShort')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
