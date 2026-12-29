import React, { useEffect, useRef, useState, useCallback } from 'react';
import { CloseIcon } from '../constants/glyphs.jsx';
import { ConfirmDiscardDialog } from './ConfirmDiscardDialog.jsx';

// HMR- and overlap-proof global scroll lock keyed by per-instance Symbol tokens.
// Guarantees html/body overflow is always restored on close or unmount.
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
  confirmOnClose = false,
  confirmTitle,
  confirmSubtitle,
  children,
}) {
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [pullUp, setPullUp] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTall, setIsTall] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const lockTokenRef = useRef(Symbol('sheet-lock'));
  const sheetRef = useRef(null);
  const bodyRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const confirmOnCloseRef = useRef(confirmOnClose);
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

  const canExpandSheet = useCallback(() => {
    const bodyEl = bodyRef.current;
    return Boolean(bodyEl && bodyEl.scrollHeight > bodyEl.clientHeight + 24);
  }, []);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    confirmOnCloseRef.current = confirmOnClose;
  }, [confirmOnClose]);

  // Phase 1: Mount/unmount lifecycle with strict timeout cleanup
  useEffect(() => {
    setShowConfirm(false);
    setDragY(0);
    setPullUp(0);
    setIsExpanded(false);
    setIsDragging(false);
    dragStateRef.current.active = false;
    dragStateRef.current.source = null;

    if (open) {
      setIsMounted(true);
      return undefined;
    }

    setIsVisible(false);
    const closeTimer = setTimeout(() => {
      setIsMounted(false);
    }, 160);

    return () => clearTimeout(closeTimer);
  }, [open]);

  // Phase 2: Wait for DOM commit, then slide up strictly on GPU via double rAF
  useEffect(() => {
    if (!open || !isMounted) return undefined;

    let raf1 = null;
    let raf2 = null;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setIsVisible(true);
      });
    });

    return () => {
      if (raf1 !== null) cancelAnimationFrame(raf1);
      if (raf2 !== null) cancelAnimationFrame(raf2);
    };
  }, [open, isMounted]);

  // Keep isTall synced so scrollable sheets smoothly interpolate 85dvh <-> 100dvh
  useEffect(() => {
    if (!open || !isMounted) {
      setIsTall(false);
      return undefined;
    }
    const updateTall = () => {
      if (canExpandSheet()) setIsTall(true);
    };
    const bodyEl = bodyRef.current;
    const t1 = setTimeout(updateTall, 60);
    const t2 = setTimeout(updateTall, 220);
    let ro = null;
    if (bodyEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateTall);
      ro.observe(bodyEl);
    }
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      ro?.disconnect();
    };
  }, [open, isMounted, scrollResetKey, canExpandSheet]);

  // Reset scroll position & expansion state when switching multi-step wizard steps
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
    setIsExpanded(false);
    setPullUp(0);
    setIsTall(false);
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
    setDragY(0);
    setIsDragging(false);
    if (confirmOnCloseRef.current) {
      setShowConfirm(true);
    } else {
      onCloseRef.current?.();
    }
  }, []);

  // Escape key handler (stable via ref)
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
    const shouldExpand =
      !state.wasExpanded &&
      state.canExpand &&
      (upDistance >= 72 || (upDistance >= 48 && state.velocity < -0.75));
    const fullDismissThreshold =
      typeof window !== 'undefined' ? Math.max(280, window.innerHeight * 0.42) : 300;
    const shouldCloseFromExpanded =
      state.wasExpanded && deltaY > fullDismissThreshold;
    const shouldCollapse =
      state.wasExpanded &&
      !shouldCloseFromExpanded &&
      (deltaY >= 56 || (deltaY >= 32 && state.velocity > 0.7));
    const shouldClose = state.wasExpanded
      ? shouldCloseFromExpanded
      : deltaY > DISMISS_DISTANCE_PX ||
        (deltaY > 48 && state.velocity > DISMISS_VELOCITY);

    state.active = false;
    state.source = null;
    setIsDragging(false);
    setPullUp(0);

    if (shouldExpand) {
      setIsTall(true);
      setIsExpanded(true);
      setDragY(0);
    } else if (shouldCollapse) {
      setIsExpanded(false);
      setDragY(0);
    } else if (shouldClose) {
      requestDismiss();
    } else {
      setDragY(0);
    }
  }, [requestDismiss]);

  // Pointer drag on top handle/header bar
  const handleHeaderPointerDown = (event) => {
    if (event.target.closest('button, input, textarea, select, a')) return;
    const tallNow = isExpanded || canExpandSheet();
    if (tallNow && !isTall) setIsTall(true);
    dragStateRef.current = {
      active: true,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: performance.now(),
      velocity: 0,
      source: 'header',
      canExpand: tallNow,
      wasExpanded: isExpanded,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setIsDragging(true);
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
      setDragY(0);
      const dampedUp = Math.max(0, (Math.abs(dy) - 10) * 0.7);
      setPullUp(Math.min(window.innerHeight * 0.16, dampedUp));
    } else {
      setPullUp(0);
      const dampedDown = state.wasExpanded ? Math.max(0, dy * 0.75) : Math.max(0, dy);
      setDragY(dampedDown);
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
        setIsDragging(true);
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
    const dampedDown = state.wasExpanded ? Math.max(0, totalDy * 0.75) : Math.max(0, totalDy);
    setDragY(dampedDown);
  };

  const handleBodyTouchEnd = () => {
    if (dragStateRef.current.source === 'body') {
      finishDrag();
    } else if (dragStateRef.current.source === 'body-armed') {
      dragStateRef.current.source = null;
    }
  };

  if (!isMounted) return null;

  const sheetTransform = isVisible
    ? `translate3d(0, ${dragY}px, 0)`
    : 'translate3d(0, 100%, 0)';

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none"
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Modal'}
      >
        {/* Simple GPU opacity scrim — immediately ignores taps when closing */}
        <button
          type="button"
          aria-label="Close modal"
          onClick={requestDismiss}
          className={[
            'fixed inset-0 bg-black/45 dark:bg-black/65 transition-opacity duration-150 ease-out will-change-[opacity] focus:outline-none',
            open ? 'pointer-events-auto' : 'pointer-events-none',
            open && isVisible ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
        />

        {/* Solid opaque GPU-composited drawer with drag-down follow & pull-up full-screen */}
        <div
          ref={sheetRef}
          className={[
            'glass-sheet relative z-10 w-full max-w-md bg-white dark:bg-[#14171D] border-t border-slate-200/80 dark:border-white/8 rounded-b-none flex flex-col overflow-hidden will-change-transform',
            isExpanded
              ? 'h-[100dvh] max-h-[100dvh] rounded-t-none'
              : isTall
                ? 'h-[85dvh] max-h-[85dvh] rounded-t-[28px]'
                : 'max-h-[85dvh] rounded-t-[28px]',
            open ? 'pointer-events-auto' : 'pointer-events-none',
          ].join(' ')}
          style={{
            transform: sheetTransform,
            contain: 'layout paint',
            ...(!isExpanded && pullUp > 0
              ? { height: `calc(85dvh + ${pullUp}px)`, maxHeight: `calc(85dvh + ${pullUp}px)` }
              : {}),
            transition: isDragging
              ? 'none'
              : open && isVisible
                ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), height 260ms cubic-bezier(0.22, 1, 0.36, 1), max-height 260ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 220ms ease-out'
                : 'transform 150ms ease-in',
          }}
        >
          {/* Draggable fixed handle + title header */}
          <div
            className="shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
            style={isExpanded ? { paddingTop: 'max(0.25rem, var(--safe-top))' } : undefined}
            onPointerDown={handleHeaderPointerDown}
            onPointerMove={handleHeaderPointerMove}
            onPointerUp={handleHeaderPointerUp}
            onPointerCancel={handleHeaderPointerUp}
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="w-10 h-1 rounded-full bg-slate-300/80 dark:bg-white/20" aria-hidden="true" />
            </div>

            <div className="flex items-start justify-between gap-3 px-5 pt-1.5 pb-3">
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

          {/* Scrollable body with pull-down-at-top dismiss */}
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
