import React, { useEffect, useRef, useState } from 'react';

/**
 * Pure GPU-composited horizontal step slider for multi-step wizards.
 * - Lazy-mounts unvisited steps so opening Step 1 never pays the SVG/DOM cost
 *   of heavy later panels (like the 25-icon dot-matrix picker).
 * - Keeps visited panels mounted so back-and-forth transitions stay silky smooth.
 * - Suppresses transitions for a single paint frame when `resetKey` changes.
 */
export function StepSlider({ step = 0, resetKey, panels = [] }) {
  const prevResetRef = useRef(resetKey);
  const [instant, setInstant] = useState(false);
  const [mountedSteps, setMountedSteps] = useState(() => new Set([step]));

  useEffect(() => {
    if (prevResetRef.current === resetKey) return undefined;
    prevResetRef.current = resetKey;
    setInstant(true);
    setMountedSteps(new Set([step]));
    const raf = requestAnimationFrame(() => setInstant(false));
    return () => cancelAnimationFrame(raf);
  }, [resetKey, step]);

  useEffect(() => {
    setMountedSteps((prev) => {
      if (prev.has(step)) return prev;
      const next = new Set(prev);
      next.add(step);
      return next;
    });
  }, [step]);

  const isResetFrame = instant || prevResetRef.current !== resetKey;

  return (
    <div className="relative -mx-2 overflow-x-clip">
      {panels.map((panel, idx) => {
        const isActive = idx === step;
        const isPast = idx < step;
        const shouldMount = isActive || (!isResetFrame && mountedSteps.has(idx));
        if (!shouldMount) return null;

        return (
          <div
            key={idx}
            aria-hidden={!isActive}
            inert={!isActive ? '' : undefined}
            className={[
              'px-2 py-0.5 will-change-[transform,opacity]',
              isResetFrame ? 'transition-none' : 'transition-all duration-200 ease-out',
              isActive
                ? 'relative z-10 opacity-100 translate-x-0 pointer-events-auto'
                : isPast
                  ? 'absolute inset-x-0 top-0 z-0 opacity-0 -translate-x-7 pointer-events-none select-none'
                  : 'absolute inset-x-0 top-0 z-0 opacity-0 translate-x-7 pointer-events-none select-none',
            ].join(' ')}
          >
            {panel}
          </div>
        );
      })}
    </div>
  );
}
