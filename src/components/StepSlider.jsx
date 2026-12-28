import React, { useEffect, useRef, useState } from 'react';

/**
 * Pure GPU-composited horizontal step slider for multi-step wizards.
 * - Zero offsetHeight / height-transition layout thrashing.
 * - Keeps panels mounted so transitions stay silky smooth on mobile.
 * - Suppresses transitions for a single paint frame when `resetKey` changes.
 */
export function StepSlider({ step = 0, resetKey, panels = [] }) {
  const prevResetRef = useRef(resetKey);
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    if (prevResetRef.current === resetKey) return undefined;
    prevResetRef.current = resetKey;
    setInstant(true);
    const raf = requestAnimationFrame(() => setInstant(false));
    return () => cancelAnimationFrame(raf);
  }, [resetKey]);

  const isResetFrame = instant || prevResetRef.current !== resetKey;

  return (
    <div className="relative -mx-2 overflow-x-clip">
      {panels.map((panel, idx) => {
        const isActive = idx === step;
        const isPast = idx < step;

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
