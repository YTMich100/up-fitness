import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import { CloseIcon } from '../constants/glyphs.jsx';
import { ConfirmDiscardDialog } from './ConfirmDiscardDialog.jsx';

// HMR- and overlap-proof global scroll lock keyed by per-instance Symbol tokens.
const activeSheetLocks =
  typeof window !== 'undefined'
    ? (window.__upSheetLocks ||= new Set())
    : new Set();

function syncScrollLock() {
  if (typeof document === 'undefined') return;
  const locked = activeSheetLocks.size > 0;
  document.body.style.overflow = locked ? 'hidden' : '';
}

const DISMISS_DISTANCE_PX = 115;
const DISMISS_VELOCITY = 0.8; // px/ms
const OPEN_TRANSITION =
  'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), max-height 240ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 220ms ease-out';
const CLOSE_TRANSITION = 'transform 150ms ease-in';

function isInsideScrollableChild(target, boundaryEl) {
  let node = target instanceof Element ? target : target?.parentElement;
  while (node && node !== boundaryEl) {
    if (
      node.getAttribute?.('data-sheet-scroll-lock') === 'true' ||
      node.getAttribute?.('role') === 'listbox'
    ) {
      return true;
    }
    const style = window.getComputedStyle(node);
    const canScrollY =
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight;
    const canScrollX =
      (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
      node.scrollWidth > node.clientWidth;
    if (canScrollY || canScrollX) return true;
    node = node.parentElement;
  }
  return false;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  titleLeading,
  headerAction,
  headerExtra,
  scrollResetKey,
  expandable = false,
  confirmOnClose = false,
  confirmTitle,
  confirmSubtitle,
  children,
}) {
  const [isMounted, setIsMounted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const lockTokenRef = useRef(Symbol('sheet-lock'));
  const scrimRef = useRef(null);
  const sheetRef = useRef(null);
  const bodyRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const confirmOnCloseRef = useRef(confirmOnClose);
  const expandableRef = useRef(expandable);
  const dragStateRef = useRef({
    active: false,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    velocity: 0,
    source: null,
    canExpand: false,
    wasExpanded: false,
  });

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    confirmOnCloseRef.current = confirmOnClose;
  }, [confirmOnClose]);

  useEffect(() => {
    expandableRef.current = expandable;
  }, [expandable]);

  const canExpandSheet = useCallback(() => Boolean(expandableRef.current), []);

  const applyTransformDirect = useCallback((offsetPx, transition = 'none') => {
    const el = sheetRef.current;
    if (!el) return;
    el.style.transition = transition;
    el.style.transform = `translate3d(0, ${offsetPx}px, 0)`;
  }, []);

  // Collapse immediately if current sheet/step becomes non-expandable
  useEffect(() => {
    if (!expandable) setIsExpanded(false);
  }, [expandable]);

  // Phase 1: Mount/unmount lifecycle with imperative close animation
  useEffect(() => {
    setShowConfirm(false);
    setIsExpanded(false);
    dragStateRef.current.active = false;
    dragStateRef.current.source = null;

    if (open) {
      setIsMounted(true);
      return undefined;
    }

    const el = sheetRef.current;
    const scrim = scrimRef.current;
    if (el) {
      el.style.transition = CLOSE_TRANSITION;
      el.style.transform = 'translate3d(0, 100%, 0)';
    }
    if (scrim) {
      scrim.style.transition = 'opacity 150ms ease-out';
      scrim.style.opacity = '0';
    }

    const closeTimer = setTimeout(() => {
      setIsMounted(false);
    }, 160);

    return () => clearTimeout(closeTimer);
  }, [open]);

  // Phase 2: Paint offscreen first, then slide up purely via DOM/GPU (zero React re-render)
  useLayoutEffect(() => {
    if (!open || !isMounted) return undefined;

    const el = sheetRef.current;
    const scrim = scrimRef.current;
    if (el) {
      el.style.transition = 'none';
      el.style.transform = 'translate3d(0, 100%, 0)';
    }
    if (scrim) {
      scrim.style.transition = 'none';
      scrim.style.opacity = '0';
    }

    let raf1 = null;
    let raf2 = null;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (sheetRef.current) {
          sheetRef.current.style.transition = OPEN_TRANSITION;
          sheetRef.current.style.transform = 'translate3d(0, 0, 0)';
        }
        if (scrimRef.current) {
          scrimRef.current.style.transition = 'opacity 180ms ease-out';
          scrimRef.current.style.opacity = '1';
        }
      });
    });

    return () => {
      if (raf1 !== null) cancelAnimationFrame(raf1);
      if (raf2 !== null) cancelAnimationFrame(raf2);
    };
  }, [open, isMounted]);

  // Reset scroll & collapse when switching multi-step wizard steps
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
    setIsExpanded(false);
  }, [scrollResetKey, open]);

  // Per-instance scroll lock (deferred 1 frame so slide-up starts without reflow jank)
  useEffect(() => {
    if (!open) return undefined;
    const token = lockTokenRef.current;
    const rafId = requestAnimationFrame(() => {
      activeSheetLocks.add(token);
      syncScrollLock();
    });
    return () => {
      cancelAnimationFrame(rafId);
      activeSheetLocks.delete(token);
      syncScrollLock();
    };
  }, [open]);

  const requestDismiss = useCallback(() => {
    dragStateRef.current.active = false;
    dragStateRef.current.source = null;
    if (confirmOnCloseRef.current) {
      applyTransformDirect(0, OPEN_TRANSITION);
      setShowConfirm(true);
    } else {
      onCloseRef.current?.();
    }
  }, [applyTransformDirect]);

  // Escape key handler
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        requestDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, requestDismiss]);

  const finishDrag = useCallback(() => {
    const state = dragStateRef.current;
    if (!state.active) return;

    const rawDelta = state.lastY - state.startY;
    const deltaY = Math.max(0, rawDelta);
    const upDistance = Math.max(0, -rawDelta);
    const velocity = state.velocity;
    const wasExpanded = state.wasExpanded;
    const canExpand = state.canExpand;

    state.active = false;
    state.source = null;

    const shouldExpand =
      !wasExpanded &&
      canExpand &&
      (upDistance >= 64 || (upDistance >= 36 && velocity < -0.65));

    const fullDismissThreshold =
      typeof window !== 'undefined' ? Math.max(280, window.innerHeight * 0.42) : 300;
    const shouldCloseFromExpanded = wasExpanded && deltaY > fullDismissThreshold;
    const shouldCollapse =
      wasExpanded &&
      !shouldCloseFromExpanded &&
      (deltaY >= 56 || (deltaY >= 32 && velocity > 0.7));
    const shouldClose = wasExpanded
      ? shouldCloseFromExpanded
      : deltaY > DISMISS_DISTANCE_PX ||
        (deltaY > 48 && velocity > DISMISS_VELOCITY);

    if (shouldExpand) {
      setIsExpanded(true);
      applyTransformDirect(0, OPEN_TRANSITION);
    } else if (shouldCollapse) {
      setIsExpanded(false);
      applyTransformDirect(0, OPEN_TRANSITION);
    } else if (shouldClose) {
      requestDismiss();
    } else {
      applyTransformDirect(0, OPEN_TRANSITION);
    }
  }, [applyTransformDirect, requestDismiss]);

  // Pointer drag on top handle/header bar — zero React state updates during move
  const handleHeaderPointerDown = (event) => {
    if (event.target.closest('button, input, textarea, select, a')) return;
    dragStateRef.current = {
      active: true,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: performance.now(),
      velocity: 0,
      source: 'header',
      canExpand: isExpanded || canExpandSheet(),
      wasExpanded: isExpanded,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleHeaderPointerMove = (event) => {
    const state = dragStateRef.current;
    if (!state.active || state.source !== 'header') return;
    const now = performance.now();
    const dt = Math.max(1, now - state.lastTime);
    const dy = event.clientY - state.startY;
    state.velocity = (event.clientY - state.lastY) / dt;
    state.lastY = event.clientY;
    state.lastTime = now;

    if (dy < 0 && !state.wasExpanded && state.canExpand) {
      // Subtle GPU rubber-band pull upward (capped at 28px; never animates height)
      const rubberUp = Math.min(28, Math.max(0, (Math.abs(dy) - 6) * 0.28));
      applyTransformDirect(-rubberUp, 'none');
    } else {
      const dampedDown = state.wasExpanded
        ? Math.max(0, dy * 0.72)
        : Math.max(0, dy);
      applyTransformDirect(dampedDown, 'none');
    }
  };

  const handleHeaderPointerUp = () => {
    if (dragStateRef.current.source === 'header') {
      finishDrag();
    }
  };

  // Touch pull-down from scroll body ONLY when scrolled to top and outside inner scroll menus
  const handleBodyTouchStart = (event) => {
    const bodyEl = bodyRef.current;
    if (!bodyEl || bodyEl.scrollTop > 0) return;
    if (isInsideScrollableChild(event.target, bodyEl)) return;
    const touch = event.touches?.[0];
    if (!touch) return;
    dragStateRef.current = {
      active: false,
      startY: touch.clientY,
      lastY: touch.clientY,
      lastTime: performance.now(),
      velocity: 0,
      source: 'body-armed',
      canExpand: false,
      wasExpanded: isExpanded,
    };
  };

  const handleBodyTouchMove = (event) => {
    const state = dragStateRef.current;
    const bodyEl = bodyRef.current;
    if (!state.source || (state.source !== 'body-armed' && state.source !== 'body')) return;
    const touch = event.touches?.[0];
    if (!touch) return;

    const totalDy = touch.clientY - state.startY;

    if (state.source === 'body-armed') {
      if (bodyEl && bodyEl.scrollTop > 0) {
        state.source = null;
        return;
      }
      if (totalDy > 10) {
        state.source = 'body';
        state.active = true;
      } else if (totalDy < -4) {
        state.source = null;
        return;
      } else {
        return;
      }
    }

    const now = performance.now();
    const dt = Math.max(1, now - state.lastTime);
    state.velocity = (touch.clientY - state.lastY) / dt;
    state.lastY = touch.clientY;
    state.lastTime = now;
    const dampedDown = state.wasExpanded
      ? Math.max(0, totalDy * 0.72)
      : Math.max(0, totalDy);
    applyTransformDirect(dampedDown, 'none');
  };

  const handleBodyTouchEnd = () => {
    if (dragStateRef.current.source === 'body') {
      finishDrag();
    } else if (dragStateRef.current.source === 'body-armed') {
      dragStateRef.current.source = null;
    }
  };

  if (!isMounted) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none"
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Modal'}
      >
        {/* Simple GPU opacity scrim controlled imperatively to avoid first-open re-render */}
        <button
          ref={scrimRef}
          type="button"
          aria-label="Close modal"
          onClick={requestDismiss}
          className={[
            'fixed inset-0 bg-black/45 dark:bg-black/65 will-change-[opacity] focus:outline-none',
            open ? 'pointer-events-auto' : 'pointer-events-none',
          ].join(' ')}
        />

        {/* Transformed outer drawer with bottom skirt so upward rubber-band never shows a gap */}
        <div
          ref={sheetRef}
          className={[
            'relative z-10 w-full max-w-md flex flex-col will-change-transform after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-16 after:bg-white dark:after:bg-[#14171D]',
            isExpanded
              ? 'h-[100dvh] max-h-[100dvh] rounded-t-none'
              : 'max-h-[88dvh] rounded-t-[28px]',
            open ? 'pointer-events-auto' : 'pointer-events-none',
          ].join(' ')}
        >
          <div
            className="glass-sheet flex-1 min-h-0 flex flex-col overflow-hidden bg-white dark:bg-[#14171D] border-t border-slate-200/80 dark:border-white/8 rounded-t-[inherit] rounded-b-none"
            style={{ contain: 'layout paint' }}
          >
            {/* Draggable fixed header with generous ~40px invisible touch target on the handle */}
            <div
              className="shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
              style={isExpanded ? { paddingTop: 'max(0.25rem, var(--safe-top))' } : undefined}
              onPointerDown={handleHeaderPointerDown}
              onPointerMove={handleHeaderPointerMove}
              onPointerUp={handleHeaderPointerUp}
              onPointerCancel={handleHeaderPointerUp}
            >
              <div className="min-h-[40px] -mb-4 pt-2.5 flex items-start justify-center">
                <span className="w-10 h-1 rounded-full bg-slate-300/80 dark:bg-white/20" aria-hidden="true" />
              </div>

              <div className="flex items-start justify-between gap-3 px-5 pt-0.5 pb-3">
                <div className="flex items-center gap-3 min-w-0">
                  {titleLeading}
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
                      {title}
                    </h2>
                    {subtitle && (
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {headerAction}
                  <button
                    type="button"
                    onClick={requestDismiss}
                    aria-label="Close"
                    className="min-h-[44px] min-w-[44px] -mr-2 -mt-1.5 flex items-center justify-center rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white active:scale-[0.95] transition outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {headerExtra && <div className="px-5 pb-3">{headerExtra}</div>}
              <hr className="divider-dotted mx-5 w-auto" />
            </div>

            {/* Scrollable content body hugging height naturally up to max-height */}
            <div
              ref={bodyRef}
              data-sheet-body="true"
              onTouchStart={handleBodyTouchStart}
              onTouchMove={handleBodyTouchMove}
              onTouchEnd={handleBodyTouchEnd}
              onTouchCancel={handleBodyTouchEnd}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 pt-4 pb-8"
              style={{
                WebkitOverflowScrolling: 'touch',
                paddingBottom: 'max(32px, calc(var(--safe-bottom) + 20px))',
              }}
            >
              {children}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDiscardDialog
        open={showConfirm}
        title={confirmTitle}
        subtitle={confirmSubtitle}
        onKeepEditing={() => setShowConfirm(false)}
        onDiscard={() => {
          setShowConfirm(false);
          onCloseRef.current?.();
        }}
      />
    </>
  );
}
