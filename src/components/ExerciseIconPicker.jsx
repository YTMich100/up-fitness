import React, { useEffect, useRef } from 'react';
import { EXERCISE_PICKER_ICONS, normalizeIconId } from '../constants/dottedIcons.js';
import { DottedIcon } from './DottedIcon.jsx';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Single horizontal scrolling icon row for Add / Edit Exercise (25 uniform 15×15 icons).
 * Automatically scrolls the selected icon smoothly into view when autofilled.
 */
export const ExerciseIconPicker = React.memo(function ExerciseIconPicker({ value = 'weight', onChange }) {
  const { t } = useI18n();
  const activeValue = normalizeIconId(value, 'weight');
  const btnRefs = useRef(new Map());
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    btnRefs.current.get(activeValue)?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [activeValue]);

  return (
    <div>
      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
        {t('exercise.iconLabel')}
      </span>
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {EXERCISE_PICKER_ICONS.map((item) => {
          const selected = activeValue === item.id;
          return (
            <button
              key={item.id}
              ref={(node) => {
                if (node) btnRefs.current.set(item.id, node);
                else btnRefs.current.delete(item.id);
              }}
              type="button"
              onClick={() => onChange(item.id)}
              title={item.label}
              aria-label={item.label}
              aria-pressed={selected}
              className={[
                'shrink-0 w-10 h-10 rounded-2xl border flex items-center justify-center transition-all duration-150 ease-out active:scale-95 active:translate-y-[1px] outline-none focus:outline-none',
                selected
                  ? 'rose-cta border-transparent'
                  : 'bg-slate-50 dark:bg-[#1B1F28] border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/12',
              ].join(' ')}
            >
              <DottedIcon name={item.id} className="w-[22px] h-[22px]" />
            </button>
          );
        })}
      </div>
    </div>
  );
});
