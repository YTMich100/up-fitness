import React, { useLayoutEffect, useRef, useState } from 'react';

const HEIGHT_TRANSITION = 'height 220ms cubic-bezier(0.32, 0.72, 0, 1)';

/**
 * Lightweight directional step slider using GPU-only translate3d + opacity,
 * paired with a measured height transition so modal top edges glide smoothly
 * between steps of different heights without layout snapping.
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

  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const prevHeightRef = useRef(null);
  const prevStateRef = useRef({ step, resetKey });
  const isAnimatingHeightRef = useRef(false);
  const cleanupAnimRef = useRef(null);

  // Track settled content height with ResizeObserver (paused while animating)
  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => {
      if (!isAnimatingHeightRef.current) {
        prevHeightRef.current = inner.getBoundingClientRect().height;
      }
    });
    ro.observe(inner);
    return () => {
      ro.disconnect();
      cleanupAnimRef.current?.();
      cleanupAnimRef.current = null;
    };
  }, []);

  // Animate wrapper height between steps of different heights
  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    const prev = prevStateRef.current;
    prevStateRef.current = { step, resetKey };

    if (!outer || !inner) return;

    const resetChanged = resetKey !== prev.resetKey;
    const stepChanged = step !== prev.step;
    const isDraggingSheet = Boolean(outer.closest('[data-sheet-dragging="true"]'));

    if (resetChanged || !stepChanged || isDraggingSheet) {
      cleanupAnimRef.current?.();
      cleanupAnimRef.current = null;
      isAnimatingHeightRef.current = false;
      outer.style.height = '';
      outer.style.overflow = '';
      outer.style.transition = '';
      prevHeightRef.current = inner.getBoundingClientRect().height;
      return;
    }

    const fromH = isAnimatingHeightRef.current
      ? outer.getBoundingClientRect().height
      : prevHeightRef.current;

    cleanupAnimRef.current?.();
    cleanupAnimRef.current = null;

    const toH = inner.getBoundingClientRect().height;
    if (!fromH || Math.abs(toH - fromH) <= 1) {
      outer.style.height = '';
      outer.style.overflow = '';
      outer.style.transition = '';
      prevHeightRef.current = toH;
      return;
    }

    isAnimatingHeightRef.current = true;
    outer.style.transition = 'none';
    outer.style.overflow = 'hidden';
    outer.style.height = `${fromH}px`;
    void outer.offsetHeight;

    let rafId = null;
    let timerId = null;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (timerId !== null) clearTimeout(timerId);
      outer.removeEventListener('transitionend', onEnd);
      outer.style.transition = '';
      outer.style.height = '';
      outer.style.overflow = '';
      isAnimatingHeightRef.current = false;
      prevHeightRef.current = inner.getBoundingClientRect().height;
      cleanupAnimRef.current = null;
    };

    const onEnd = (e) => {
      if (e.target === outer && e.propertyName === 'height') finish();
    };

    outer.addEventListener('transitionend', onEnd);
    timerId = setTimeout(finish, 260);
    cleanupAnimRef.current = () => {
      if (finished) return;
      finished = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (timerId !== null) clearTimeout(timerId);
      outer.removeEventListener('transitionend', onEnd);
      isAnimatingHeightRef.current = false;
    };

    rafId = requestAnimationFrame(() => {
      if (finished) return;
      outer.style.transition = HEIGHT_TRANSITION;
      outer.style.height = `${toH}px`;
    });
  }, [step, resetKey]);

  const animClass =
    anim.dir > 0
      ? 'animate-step-in-right'
      : anim.dir < 0
        ? 'animate-step-in-left'
        : '';

  return (
    <div ref={outerRef} className="relative -mx-2 overflow-x-hidden">
      <div ref={innerRef}>
        <div
          key={`${resetKey ?? 'default'}-${step}`}
          className={`px-2 py-0.5 will-change-[transform,opacity] ${animClass}`}
        >
          {panels[step] ?? null}
        </div>
      </div>
    </div>
  );
}
