import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DottedIcon } from './DottedIcon.jsx';
import { ChevronIcon } from '../constants/glyphs.jsx';
import {
  CANONICAL_MUSCLE_GROUPS,
  isRecognizedMuscleGroup,
} from '../constants/muscles.js';
import { formatWeightDisplay, getLatestEntry } from '../utils/weight.js';
import { NO_AUTOFILL_PROPS } from '../utils/inputProps.js';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Target name input with combined autocomplete dropdown:
 * - Single tap opens ONLY the dropdown (readOnly + inputMode="none", no mobile keyboard).
 * - Double tap unlocks typing and opens the mobile keyboard to filter/type custom targets.
 * - Tracked Linked Lifts listed first (rose icon + weight pill).
 * - Canonical Muscle Groups listed below (cyan dot-matrix check + "Muscle" tag).
 */
export function TargetLiftInput({
  value,
  linkedLift,
  exercises = [],
  onChange,
  onOpenChange,
}) {
  const { t, tMuscle } = useI18n();
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const lastTapRef = useRef(0);

  const isLinked = Boolean(linkedLift);
  const isRecognizedMuscle = !isLinked && isRecognizedMuscleGroup(value);

  const { liftMatches, muscleMatches } = useMemo(() => {
    const q = value.trim().toLowerCase();
    const filterAndRank = (items, getLabel) => {
      if (showAll || !q) return items;
      const starts = [];
      const contains = [];
      for (const item of items) {
        const lower = getLabel(item).toLowerCase();
        if (!lower.includes(q)) continue;
        if (lower.startsWith(q)) starts.push(item);
        else contains.push(item);
      }
      return [...starts, ...contains];
    };

    const lifts = filterAndRank(exercises, (ex) => ex.name || '');
    const liftNamesLower = new Set(lifts.map((l) => (l.name || '').trim().toLowerCase()));
    const muscles = filterAndRank(CANONICAL_MUSCLE_GROUPS, (m) => m).filter(
      (m) => !liftNamesLower.has(m.toLowerCase())
    );
    return { liftMatches: lifts, muscleMatches: muscles };
  }, [exercises, value, showAll]);

  const totalMatches = liftMatches.length + muscleMatches.length;
  const totalAvailable = exercises.length + CANONICAL_MUSCLE_GROUPS.length;
  const showDropdown = open && totalMatches > 0;

  useEffect(() => {
    onOpenChange?.(showDropdown);
  }, [showDropdown, onOpenChange]);

  useLayoutEffect(() => {
    if (!showDropdown || !wrapperRef.current) {
      setMenuStyle(null);
      return undefined;
    }

    const updatePosition = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const vv = window.visualViewport;
      const vpTop = vv?.offsetTop ?? 0;
      const vpHeight = vv?.height ?? window.innerHeight;
      const vpBottom = vpTop + vpHeight;
      const spaceAbove = rect.top - vpTop - 10;
      const spaceBelow = vpBottom - rect.bottom - 10;
      const openAbove = spaceAbove >= 140 || spaceAbove >= spaceBelow;

      setMenuStyle({
        left: rect.left,
        width: rect.width,
        top: openAbove ? undefined : rect.bottom + 6,
        bottom: openAbove ? window.innerHeight - rect.top + 6 : undefined,
        maxListHeight: Math.min(
          224,
          Math.max(96, Math.floor((openAbove ? spaceAbove : spaceBelow) - 40))
        ),
        openAbove,
      });
    };

    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', updatePosition);
    vv?.addEventListener('scroll', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
      vv?.removeEventListener('resize', updatePosition);
      vv?.removeEventListener('scroll', updatePosition);
    };
  }, [showDropdown, totalMatches]);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (
        !wrapperRef.current?.contains(event.target) &&
        !dropdownRef.current?.contains(event.target)
      ) {
        setOpen(false);
        setShowAll(false);
        setIsTyping(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  const unlockTyping = () => {
    const el = inputRef.current;
    if (el) {
      el.readOnly = false;
      el.inputMode = 'text';
      el.focus();
      const len = el.value.length;
      try {
        el.setSelectionRange(len, len);
      } catch {
        // Ignore selection errors on unsupported browsers
      }
    }
    setIsTyping(true);
    setOpen(true);
    setShowAll(false);
  };

  const handleSelect = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
    setShowAll(false);
    setIsTyping(false);
    inputRef.current?.blur();
  };

  const handleInputClick = () => {
    if (isTyping) {
      setOpen(true);
      return;
    }
    const now = Date.now();
    if (now - lastTapRef.current <= 450) {
      lastTapRef.current = 0;
      unlockTyping();
      return;
    }
    lastTapRef.current = now;
    setShowAll(true);
    setOpen(true);
  };

  const handleToggleBrowse = () => {
    if (showDropdown && showAll && !isTyping) {
      setOpen(false);
      setShowAll(false);
    } else {
      setIsTyping(false);
      inputRef.current?.blur();
      setShowAll(true);
      setOpen(true);
    }
  };

  return (
    <div ref={wrapperRef} className="relative flex-1 min-w-0">
      {linkedLift ? (
        <span
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-600 pointer-events-none"
        >
          <DottedIcon name={linkedLift.icon || 'weight'} className="w-4 h-4" />
        </span>
      ) : isRecognizedMuscle ? (
        <span
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0891B2] pointer-events-none"
        >
          <DottedIcon name="check" className="w-4 h-4" />
        </span>
      ) : null}

      <input
        ref={inputRef}
        type="search"
        name="field_target_x1"
        value={value}
        maxLength={40}
        readOnly={!isTyping}
        inputMode={isTyping ? 'text' : 'none'}
        {...NO_AUTOFILL_PROPS}
        onClick={handleInputClick}
        onDoubleClick={unlockTyping}
        onChange={(e) => {
          onChange(e.target.value);
          setShowAll(false);
          setOpen(true);
        }}
        onBlur={() => {
          if (isTyping) setIsTyping(false);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' || e.key === 'Tab') {
            setOpen(false);
            setShowAll(false);
            setIsTyping(false);
          }
        }}
        placeholder={t('targets.placeholder')}
        className={[
          'w-full min-w-0 border rounded-xl py-2 pr-8 text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none transition-colors',
          !isTyping ? 'cursor-pointer' : '',
          isLinked
            ? 'pl-9 bg-rose-50/65 dark:bg-rose-500/15 border-rose-300/90 dark:border-rose-500/40 focus:bg-white dark:focus:bg-[#202530] focus:border-rose-500'
            : isRecognizedMuscle
              ? 'pl-9 bg-white dark:bg-[#1C2029] border-slate-200/80 dark:border-white/10 focus:border-cyan-500'
              : 'pl-3 bg-white dark:bg-[#1C2029] border-slate-200/80 dark:border-white/10 focus:border-cyan-500',
        ].join(' ')}
      />

      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleToggleBrowse}
        aria-label="Browse lifts and muscle groups"
        title="Browse lifts and muscle groups"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition outline-none focus:outline-none"
      >
        <ChevronIcon
          className={`w-3.5 h-3.5 transition-transform duration-150 ${
            showDropdown ? 'rotate-180 text-cyan-700' : ''
          }`}
        />
      </button>

      {showDropdown &&
        menuStyle &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={dropdownRef}
            role="listbox"
            aria-label="Matching lifts and muscle groups"
            style={{
              position: 'fixed',
              left: `${menuStyle.left}px`,
              width: `${menuStyle.width}px`,
              top: menuStyle.top !== undefined ? `${menuStyle.top}px` : undefined,
              bottom:
                menuStyle.bottom !== undefined ? `${menuStyle.bottom}px` : undefined,
            }}
            className="z-[70] rounded-2xl bg-white dark:bg-[#181B22] border border-slate-200/95 dark:border-white/10 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.18)] overflow-hidden"
          >
            <div className="px-3 py-1.5 bg-slate-50/90 dark:bg-black/25 border-b border-slate-100 dark:border-white/8 flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {liftMatches.length > 0 ? t('targets.liftsAndMuscles') : t('targets.muscleGroups')}
              </span>
              <div className="flex items-center gap-2.5">
                {!isTyping && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={unlockTyping}
                    className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white outline-none focus:outline-none"
                  >
                    {t('targets.typeCustom')}
                  </button>
                )}
                {totalMatches < totalAvailable && (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setShowAll(true)}
                    className="text-[10px] font-bold text-cyan-700 dark:text-cyan-400 hover:text-cyan-800 outline-none focus:outline-none"
                  >
                    {t('targets.showAll', { count: totalAvailable })}
                  </button>
                )}
              </div>
            </div>

            <div
              data-sheet-scroll-lock="true"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              style={{ maxHeight: `${menuStyle.maxListHeight}px` }}
              className="overflow-y-auto overscroll-contain divide-y divide-slate-100/90 dark:divide-white/6"
            >
              {liftMatches.map((lift) => {
                const latest = getLatestEntry(lift.history);
                const display = formatWeightDisplay(
                  latest?.raw || '0',
                  lift.unit,
                  lift.perSide
                );
                const isSelected =
                  value.trim().toLowerCase() === (lift.name || '').trim().toLowerCase();

                return (
                  <button
                    key={`lift-${lift.id}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(lift.name)}
                    className={[
                      'w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition outline-none focus:outline-none',
                      isSelected ? 'bg-rose-50/80 dark:bg-rose-500/20' : 'hover:bg-slate-50 dark:hover:bg-white/5 active:bg-rose-50/60',
                    ].join(' ')}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-rose-500/10 dark:bg-rose-500/20 border border-rose-200/70 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                        <DottedIcon name={lift.icon || 'weight'} className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {lift.name}
                      </span>
                    </span>

                    <span className="shrink-0 tabular-nums text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/20 border border-rose-200/80 dark:border-rose-500/30 text-rose-700 dark:text-rose-300">
                      {display.value}
                      {display.perSideTag ? ` ${display.perSideTag}` : ''}{' '}
                      {display.unitLabel.toLowerCase()}
                    </span>
                  </button>
                );
              })}

              {muscleMatches.map((muscle) => {
                const isSelected = value.trim().toLowerCase() === muscle.toLowerCase();
                return (
                  <button
                    key={`muscle-${muscle}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(muscle)}
                    className={[
                      'w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition outline-none focus:outline-none',
                      isSelected ? 'bg-cyan-50/80 dark:bg-cyan-500/20' : 'hover:bg-slate-50 dark:hover:bg-white/5 active:bg-cyan-50/60',
                    ].join(' ')}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-cyan-500/10 dark:bg-cyan-500/20 border border-cyan-200/70 dark:border-cyan-500/30 flex items-center justify-center text-[#0891B2] dark:text-cyan-400 shrink-0">
                        <DottedIcon name="check" className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {tMuscle(muscle)}
                      </span>
                    </span>

                    <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400">
                      {t('targets.muscleTag')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
