import React, { useState } from 'react';

/**
 * Lightweight directional step slider using GPU-only translate3d + opacity.
 * - Renders only the active step (zero hidden SVG/DOM cost on first open).
 * - Animates forward (right -> center) and backward (left -> center) cleanly.
 */
export function StepSlider({ step = 0, resetKey, panels = [] }) {
  const [anim, setAnim] = useState({
    step,
    resetKey,
    dir: 0,
  });

  if (resetKey !== anim.resetKey) {
    setAnim({ step, resetKey, dir: 0 });
  } else if (step !== anim.step) {
    setAnim({
      step,
      resetKey,
      dir: step > anim.step ? 1 : -1,
    });
  }

  const animClass =
    anim.dir > 0
      ? 'animate-step-in-right'
      : anim.dir < 0
        ? 'animate-step-in-left'
        : '';

  return (
    <div className="relative -mx-2 overflow-x-hidden">
      <div
        key={`${resetKey ?? 'default'}-${step}`}
        className={`px-2 py-0.5 will-change-[transform,opacity] ${animClass}`}
      >
        {panels[step] ?? null}
      </div>
    </div>
  );
}
