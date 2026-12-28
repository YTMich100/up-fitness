import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SegmentedControl } from './SettingsControls.jsx';
import { DottedIcon } from './DottedIcon.jsx';
import { CheckIcon, ChevronIcon } from '../constants/glyphs.jsx';
import { OTHER_UNITS, isWeightUnit } from '../utils/weight.js';
import { useI18n } from '../hooks/useI18n.jsx';

const OTHER_UNIT_ICONS = {
  min: 'sun',
  km: 'running_belt',
  m: 'wave',
  lvl: 'up',
  flr: 'mountain',
  reps: 'bicep',
  kcal: 'fire',
};

/**
 * Compact 2-column unit selector row for Add/Edit Exercise:
 * - Left: 3-way animated segmented control (kg | lbs | Other)
 * - Right: (2x) per-side toggle for weight units, OR custom built-in dotted-icon dropdown for Other
 */
export const ExerciseUnitControls = React.memo(function ExerciseUnitControls({
  unit = 'Kg',
  perSide = false,
  onSelectUnit,
  onTogglePerSide,
}) {
  const { t } = useI18n();
  const isWeight = isWeightUnit(unit);
  const segValue = unit === 'Kg' ? 'Kg' : unit === 'Lbs' ? 'Lbs' : 'Other';
  const prevIsWeightRef = useRef(isWeight);
  const [flipTick, setFlipTick] = useState(0);

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  if (prevIsWeightRef.current !== isWeight) {
    prevIsWeightRef.current = isWeight;
    setFlipTick((n) => n + 1);
    if (isWeight && menuOpen) setMenuOpen(false);
  }

  useLayoutEffect(() => {
    if (!menuOpen || !triggerRef.current) {
      setMenuStyle(null);
      return undefined;
    }

    const updatePosition = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const vv = window.visualViewport;
      const vpTop = vv?.offsetTop ?? 0;
      const vpHeight = vv?.height ?? window.innerHeight;
      const vpBottom = vpTop + vpHeight;
      const spaceAbove = rect.top - vpTop - 10;
      const spaceBelow = vpBottom - rect.bottom - 10;
      const openAbove = spaceAbove >= 180 || spaceAbove >= spaceBelow;
      const width = Math.max(rect.width, 148);
      const maxLeft = Math.max(12, window.innerWidth - width - 12);
      const left = Math.min(maxLeft, Math.max(12, rect.right - width));

      setMenuStyle({
        left,
        width,
        openAbove,
        top: openAbove ? undefined : rect.bottom + 6,
        bottom: openAbove ? window.innerHeight - rect.top + 6 : undefined,
        maxListHeight: Math.min(
          280,
          Math.max(120, Math.floor((openAbove ? spaceAbove : spaceBelow) - 12))
        ),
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
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handlePointerDown = (event) => {
      if (
        !triggerRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSegmentChange = (nextSeg) => {
    if (nextSeg === 'Kg' || nextSeg === 'Lbs') {
      setMenuOpen(false);
      onSelectUnit?.(nextSeg);
    } else {
      onSelectUnit?.(isWeight ? 'min' : unit);
    }
  };

  const activeIcon = OTHER_UNIT_ICONS[unit] || 'sun';

  return (
    <div className="grid grid-cols-5 gap-2.5">
      <div className="col-span-3">
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
          {t('exercise.unitLabel')}
        </span>
        <SegmentedControl
          value={segValue}
          onChange={handleSegmentChange}
          activeTextClass="text-rose-700 dark:text-rose-300"
          trackClass="bg-slate-100 dark:bg-black/35 border border-slate-200/80 dark:border-white/10"
          options={[
            { id: 'Kg', label: 'kg' },
            { id: 'Lbs', label: 'lbs' },
            { id: 'Other', label: t('exercise.unitOther') },
          ]}
        />
      </div>

      <div className="col-span-2">
        <div
          key={`${isWeight ? 'weight' : 'other'}-${flipTick}`}
          className={flipTick > 0 ? 'animate-flap-drop' : undefined}
        >
          {isWeight ? (
            <>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                {t('exercise.perSideLabel')}
              </span>
              <button
                type="button"
                onClick={onTogglePerSide}
                aria-pressed={perSide}
                className={[
                  'touch-manipulation w-full min-h-[48px] rounded-full border text-[11px] font-bold px-2.5 flex items-center justify-between gap-1 transition-all duration-150 active:scale-[0.96]',
                  perSide
                    ? 'bg-rose-50 dark:bg-rose-500/20 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-50 dark:bg-[#1B1F28] border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-300',
                ].join(' ')}
              >
                <span className="truncate">×2</span>
                <span
                  className={[
                    'w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors duration-200 shrink-0',
                    perSide ? 'bg-rose-600' : 'bg-slate-300 dark:bg-white/20',
                  ].join(' ')}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full bg-white shadow-xs will-change-transform"
                    style={{
                      transform: `translate3d(${perSide ? '14px' : '0px'}, 0, 0)`,
                      transition: 'transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                  />
                </span>
              </button>
            </>
          ) : (
            <>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                {t('exercise.customUnitLabel')}
              </span>
              <button
                ref={triggerRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="touch-manipulation w-full min-h-[48px] rounded-full bg-rose-50 dark:bg-rose-500/18 border border-rose-300/90 dark:border-rose-500/40 px-3 flex items-center justify-between gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300 active:scale-[0.96] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <DottedIcon name={activeIcon} className="w-4 h-4 shrink-0" />
                  <span className="truncate">{unit}</span>
                </span>
                <ChevronIcon
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </>
          )}
        </div>
      </div>

      {menuOpen &&
        menuStyle &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={t('exercise.customUnitLabel')}
            style={{
              position: 'fixed',
              left: `${menuStyle.left}px`,
              width: `${menuStyle.width}px`,
              top: menuStyle.top !== undefined ? `${menuStyle.top}px` : undefined,
              bottom:
                menuStyle.bottom !== undefined ? `${menuStyle.bottom}px` : undefined,
            }}
            className={`z-[70] rounded-2xl bg-white dark:bg-[#181B22] border border-slate-200/95 dark:border-white/10 shadow-[0_14px_32px_-10px_rgba(15,23,42,0.22)] overflow-hidden ${
              menuStyle.openAbove ? 'animate-menu-pop-up' : 'animate-menu-pop-down'
            }`}
          >
            <div
              data-sheet-scroll-lock="true"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              style={{ maxHeight: `${menuStyle.maxListHeight}px` }}
              className="overflow-y-auto overscroll-contain p-1.5 space-y-0.5"
            >
              {OTHER_UNITS.map((opt) => {
                const selected = unit === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onSelectUnit?.(opt);
                      setMenuOpen(false);
                    }}
                    className={[
                      'touch-manipulation w-full min-h-[40px] px-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-colors outline-none focus:outline-none',
                      selected
                        ? 'bg-rose-500/12 dark:bg-rose-500/20 text-rose-700 dark:text-rose-200 font-bold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/6 font-semibold',
                    ].join(' ')}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={[
                          'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border',
                          selected
                            ? 'bg-rose-500/15 border-rose-300/70 dark:border-rose-500/40 text-rose-600 dark:text-rose-300'
                            : 'bg-rose-500/8 border-rose-200/50 dark:border-white/10 text-rose-600 dark:text-rose-400',
                        ].join(' ')}
                      >
                        <DottedIcon
                          name={OTHER_UNIT_ICONS[opt] || 'sun'}
                          className="w-4 h-4"
                        />
                      </span>
                      <span className="text-xs truncate">{opt}</span>
                    </span>
                    {selected && (
                      <CheckIcon className="w-3.5 h-3.5 text-rose-600 dark:text-rose-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
});
