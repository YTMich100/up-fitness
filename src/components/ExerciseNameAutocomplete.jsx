import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DottedIcon } from './DottedIcon.jsx';
import { searchExerciseTemplates } from '../constants/exerciseTemplates.js';
import { NO_AUTOFILL_PROPS } from '../utils/inputProps.js';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Smart Exercise Name input with live template autocomplete (1+ chars).
 * Shows each template's dot-matrix icon, name, and muscle group (or "Added" badge).
 */
export function ExerciseNameAutocomplete({
  id = 'up_lift_x1',
  value,
  exercises = [],
  editingExerciseId = null,
  onChange,
  onSelectTemplate,
}) {
  const { t, tMuscle } = useI18n();
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  const trackedNames = useMemo(() => {
    const set = new Set();
    for (const ex of exercises) {
      if (editingExerciseId && ex.id === editingExerciseId) continue;
      if (ex?.name) set.add(ex.name.trim().toLowerCase());
    }
    return set;
  }, [exercises, editingExerciseId]);

  const matches = useMemo(() => {
    if (value.trim().length < 1) return [];
    return searchExerciseTemplates(value, 24);
  }, [value]);

  const showDropdown = open && matches.length > 0;

  useLayoutEffect(() => {
    if (!showDropdown || !inputRef.current) {
      setMenuStyle(null);
      return undefined;
    }

    const updatePosition = () => {
      if (!inputRef.current) return;
      const rect = inputRef.current.getBoundingClientRect();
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
          Math.max(96, Math.floor((openAbove ? spaceAbove : spaceBelow) - 8))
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
  }, [showDropdown, matches.length]);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (
        !wrapperRef.current?.contains(event.target) &&
        !dropdownRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  const handlePick = (tpl) => {
    setOpen(false);
    onSelectTemplate?.(tpl);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
      >
        {t('exercise.nameLabel')}
      </label>
      <input
        ref={inputRef}
        id={id}
        name="field_lift_x1"
        type="search"
        value={value}
        {...NO_AUTOFILL_PROPS}
        onFocus={() => {
          if (value.trim().length >= 1) setOpen(true);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(e.target.value.trim().length >= 1);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
        placeholder={t('exercise.namePlaceholder')}
        maxLength={80}
        className="glass-input glass-input-rose w-full min-h-[48px] rounded-2xl px-3.5 text-sm font-medium"
      />

      {showDropdown &&
        menuStyle &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={dropdownRef}
            role="listbox"
            aria-label="Exercise templates"
            style={{
              position: 'fixed',
              left: `${menuStyle.left}px`,
              width: `${menuStyle.width}px`,
              top: menuStyle.top !== undefined ? `${menuStyle.top}px` : undefined,
              bottom:
                menuStyle.bottom !== undefined ? `${menuStyle.bottom}px` : undefined,
            }}
            className="z-[70] rounded-2xl bg-white dark:bg-[#181B22] border border-slate-200/95 dark:border-white/10 shadow-[0_14px_32px_-10px_rgba(15,23,42,0.2)] overflow-hidden"
          >
            <div
              data-sheet-scroll-lock="true"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              style={{ maxHeight: `${menuStyle.maxListHeight}px` }}
              className="overflow-y-auto overscroll-contain divide-y divide-slate-100/90 dark:divide-white/6"
            >
              {matches.map((tpl) => {
                const isAdded = trackedNames.has(tpl.name.toLowerCase());
                return (
                  <button
                    key={tpl.name}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handlePick(tpl)}
                    className="w-full px-3 py-2.5 flex items-center justify-between gap-2.5 text-left hover:bg-rose-50/50 dark:hover:bg-white/5 active:bg-rose-50/90 transition-colors outline-none focus:outline-none"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-rose-500/10 dark:bg-rose-500/20 border border-rose-200/70 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                        <DottedIcon name={tpl.icon} className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {tpl.name}
                      </span>
                    </span>

                    <span
                      className={[
                        'shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full',
                        isAdded
                          ? 'bg-slate-200/80 dark:bg-white/15 text-slate-600 dark:text-slate-300'
                          : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400',
                      ].join(' ')}
                    >
                      {isAdded ? t('exercise.addedBadge') : tMuscle(tpl.muscleGroup)}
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
