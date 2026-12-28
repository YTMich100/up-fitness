import React, { useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Compact step progress bar rendered inside BottomSheet's fixed headerExtra
 * with sliding fill bars and directional step title transitions.
 */
export function StepProgress({
  steps = [],
  currentStep = 0,
  resetKey,
  accent = 'cyan',
  onStepClick,
}) {
  const { t } = useI18n();
  const [anim, setAnim] = useState({
    step: currentStep,
    resetKey,
    dir: 0,
  });

  if (resetKey !== anim.resetKey) {
    setAnim({ step: currentStep, resetKey, dir: 0 });
  } else if (currentStep !== anim.step) {
    setAnim({
      step: currentStep,
      resetKey,
      dir: currentStep > anim.step ? 1 : -1,
    });
  }

  const total = steps.length;
  const activeLabel = steps[currentStep] || '';
  const labelAnimClass =
    anim.dir > 0
      ? 'animate-step-label-right'
      : anim.dir < 0
      ? 'animate-step-label-left'
      : '';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="tabular-nums font-semibold text-slate-500 uppercase tracking-wider">
          {t('common.stepOf', { current: currentStep + 1, total })}
        </span>
        <span
          key={`${resetKey ?? 'default'}-${currentStep}`}
          className={`font-bold text-slate-800 dark:text-slate-100 ${labelAnimClass}`}
        >
          {activeLabel}
        </span>
      </div>
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      >
        {steps.map((label, idx) => {
          const isActive = idx <= currentStep;
          const canJump = Boolean(onStepClick) && idx !== currentStep;
          return (
            <button
              key={label}
              type="button"
              disabled={!canJump}
              onClick={() => canJump && onStepClick(idx)}
              aria-label={`Step ${idx + 1}: ${label}`}
              className={[
                'relative h-1.5 rounded-full overflow-hidden bg-slate-200/80 dark:bg-white/12 outline-none focus:outline-none',
                canJump ? 'cursor-pointer hover:bg-slate-300/80' : 'cursor-default',
              ].join(' ')}
            >
              <span
                className={[
                  'absolute inset-0 rounded-full origin-left transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]',
                  accent === 'rose' ? 'bg-rose-600' : 'bg-cyan-600',
                ].join(' ')}
                style={{ transform: isActive ? 'scaleX(1)' : 'scaleX(0)' }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
