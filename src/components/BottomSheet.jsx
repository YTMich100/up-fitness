import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import { CloseIcon } from '../constants/glyphs.jsx';
import { ConfirmDiscardDialog } from './ConfirmDiscardDialog.jsx';

const activeSheetLocks =
  typeof window !== 'undefined' ? (window.__upSheetLocks ||= new Set()) : new Set();

function syncScrollLock() {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = activeSheetLocks.size > 0 ? 'hidden' : '';
  }
}

const DISMISS_DISTANCE_PX = 115;
const DISMISS_VELOCITY = 0.8;
const REST_RATIO = 0.18; // Expandable sheets rest at translateY(18%) of 100dvh
const SNAP_TRANSITION = 'transform 320ms cubic-bezier(0.32, 0.72, 0, 1)';
const CLOSE_TRANSITION = 'transform 160ms ease-in';

const getRestPx = () => (typeof window === 'undefined' ? 140 : Math.round(window.innerHeight * REST_RATIO));

function isInsideScrollableChild(target, boundaryEl) {
  let node = target instanceof Element ? target : target?.parentElement;
  while (node && node !== boundaryEl) {
    if (node.getAttribute?.('data-sheet-scroll-lock') === 'true' || node.getAttribute?.('role') === 'listbox') {
      return true;
    }
    const style = window.getComputedStyle(node);
    const canScrollY = (style.overflowY === 'auto' || style.overflowY === 'scroll') && node.scrollHeight > node.clientHeight;
    const canScrollX = (style.overflowX === 'auto' || style.overflowX === 'scroll') && node.scrollWidth > node.clientWidth;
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

  const isFullDetentMode = expandable === true || expandable === 'full';
  const isGestureExpandMode = expandable === 'gesture';
  const canExpandNow = isFullDetentMode || isGestureExpandMode;

  const lockTokenRef = useRef(Symbol('sheet-lock'));
  const scrimRef = useRef(null);
  const sheetRef = useRef(null);
  const bodyRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const confirmOnCloseRef = useRef(confirmOnClose);
  const modeRef = useRef({ isFullDetentMode, isGestureExpandMode, canExpandNow });
  const isExpandedRef = useRef(false);
  const hasOpenedRef = useRef(false);
  const dragRef = useRef({ active: false, startY: 0, lastY: 0, lastTime: 0, velocity: 0, source: null, baseOffset: 0, isFullDetent: false, isGestureExpand: false, canExpand: false, wasExpanded: false, onHandle: false });

  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => { confirmOnCloseRef.current = confirmOnClose; }, [confirmOnClose]);
  useEffect(() => { modeRef.current = { isFullDetentMode, isGestureExpandMode, canExpandNow }; }, [isFullDetentMode, isGestureExpandMode, canExpandNow]);
  useEffect(() => { isExpandedRef.current = isExpanded; }, [isExpanded]);

  const applyTransform = useCallback((value, transition = 'none') => {
    const el = sheetRef.current;
    if (!el) return;
    el.style.transition = transition;
    el.style.transform = typeof value === 'number' ? `translate3d(0, ${value}px, 0)` : `translate3d(0, ${value}, 0)`;
  }, []);

  const getRestingTransform = useCallback(
    (expanded, isFullDetent) => (isFullDetent && !expanded ? `${REST_RATIO * 100}%` : '0px'),
    []
  );

  useEffect(() => { if (!canExpandNow) setIsExpanded(false); }, [canExpandNow]);

  // Phase 1: Mount/unmount lifecycle with imperative GPU close slide
  useEffect(() => {
    setShowConfirm(false);
    setIsExpanded(false);
    dragRef.current.active = false;
    dragRef.current.source = null;

    if (open) { setIsMounted(true); return undefined; }

    hasOpenedRef.current = false;
    applyTransform('100%', CLOSE_TRANSITION);
    if (scrimRef.current) {
      scrimRef.current.style.transition = 'opacity 160ms ease-out';
      scrimRef.current.style.opacity = '0';
    }
    const closeTimer = setTimeout(() => setIsMounted(false), 170);
    return () => clearTimeout(closeTimer);
  }, [open, applyTransform]);

  // Phase 2: Paint offscreen first, then slide up purely via GPU transform (zero re-render)
  useLayoutEffect(() => {
    if (!open || !isMounted) return undefined;
    applyTransform('100%', 'none');
    if (scrimRef.current) {
      scrimRef.current.style.transition = 'none';
      scrimRef.current.style.opacity = '0';
    }
    let raf1 = null;
    let raf2 = null;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        hasOpenedRef.current = true;
        applyTransform(getRestingTransform(false, modeRef.current.isFullDetentMode), SNAP_TRANSITION);
        if (scrimRef.current) {
          scrimRef.current.style.transition = 'opacity 200ms ease-out';
          scrimRef.current.style.opacity = '1';
        }
      });
    });
    return () => {
      if (raf1 !== null) cancelAnimationFrame(raf1);
      if (raf2 !== null) cancelAnimationFrame(raf2);
    };
  }, [open, isMounted, applyTransform, getRestingTransform]);

  // Only animate resting transform for full-detent sheets (gesture mode stays at translateY(0))
  useLayoutEffect(() => {
    if (!open || !isMounted || !hasOpenedRef.current || dragRef.current.active) return;
    applyTransform(getRestingTransform(isExpanded, isFullDetentMode), SNAP_TRANSITION);
  }, [isFullDetentMode, isExpanded, open, isMounted, applyTransform, getRestingTransform]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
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
    dragRef.current.active = false;
    dragRef.current.source = null;
    if (confirmOnCloseRef.current) {
      applyTransform(getRestingTransform(isExpandedRef.current, modeRef.current.isFullDetentMode), SNAP_TRANSITION);
      setShowConfirm(true);
    } else {
      onCloseRef.current?.();
    }
  }, [applyTransform, getRestingTransform]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') requestDismiss(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, requestDismiss]);

  const finishDrag = useCallback(() => {
    const state = dragRef.current;
    if (!state.active) return;
    const rawDelta = state.lastY - state.startY;
    const deltaY = Math.max(0, rawDelta);
    const upDistance = Math.max(0, -rawDelta);
    const { velocity, wasExpanded, canExpand, isFullDetent, onHandle } = state;
    state.active = false;
    state.source = null;

    // Clean tap on the handle toggles fullscreen on expandable sheets
    if (onHandle && canExpand && Math.abs(rawDelta) < 6) {
      const nextExpanded = !wasExpanded;
      setIsExpanded(nextExpanded);
      applyTransform(getRestingTransform(nextExpanded, isFullDetent), SNAP_TRANSITION);
      return;
    }

    if (!canExpand) {
      if (deltaY > DISMISS_DISTANCE_PX || (deltaY > 48 && velocity > DISMISS_VELOCITY)) requestDismiss();
      else applyTransform('0px', SNAP_TRANSITION);
      return;
    }

    const restVal = getRestingTransform(false, isFullDetent);
    const shouldExpand = !wasExpanded && (upDistance >= 56 || (upDistance >= 32 && velocity < -0.6));
    const fullDismissPx = typeof window !== 'undefined' ? Math.max(280, window.innerHeight * 0.44) : 300;
    const shouldCloseFromExpanded = wasExpanded && deltaY > fullDismissPx;
    const shouldCollapse = wasExpanded && !shouldCloseFromExpanded && (deltaY >= 56 || (deltaY >= 32 && velocity > 0.7));
    const shouldCloseFromRest = !wasExpanded && (deltaY > DISMISS_DISTANCE_PX || (deltaY > 48 && velocity > DISMISS_VELOCITY));

    if (shouldExpand) {
      setIsExpanded(true);
      applyTransform('0px', SNAP_TRANSITION);
    } else if (shouldCollapse) {
      setIsExpanded(false);
      applyTransform(restVal, SNAP_TRANSITION);
    } else if (shouldCloseFromExpanded || shouldCloseFromRest) {
      requestDismiss();
    } else {
      applyTransform(wasExpanded ? '0px' : restVal, SNAP_TRANSITION);
    }
  }, [applyTransform, getRestingTransform, requestDismiss]);

  const startDragState = (clientY, source, active, onHandle = false) => {
    const { isFullDetentMode: isFullDetent, isGestureExpandMode: isGestureExpand, canExpandNow: canExpand } = modeRef.current;
    const wasExpanded = canExpand && isExpandedRef.current;
    dragRef.current = {
      active,
      startY: clientY,
      lastY: clientY,
      lastTime: performance.now(),
      velocity: 0,
      source,
      baseOffset: isFullDetent && !wasExpanded ? getRestPx() : 0,
      isFullDetent,
      isGestureExpand,
      canExpand,
      wasExpanded,
      onHandle,
    };
  };

  const trackDrag = (clientY, allowUp) => {
    const state = dragRef.current;
    const now = performance.now();
    const dt = Math.max(1, now - state.lastTime);
    const dy = clientY - state.startY;
    state.velocity = (clientY - state.lastY) / dt;
    state.lastY = clientY;
    state.lastTime = now;
    if (allowUp && state.isGestureExpand && !state.wasExpanded && dy < 0) {
      const rubberUp = Math.min(24, Math.max(0, (Math.abs(dy) - 6) * 0.25));
      applyTransform(-rubberUp, 'none');
      return;
    }
    const nextY = allowUp && state.isFullDetent
      ? Math.max(0, state.baseOffset + dy)
      : state.baseOffset + Math.max(0, dy);
    applyTransform(nextY, 'none');
  };

  const handleHeaderPointerDown = (event) => {
    if (event.target.closest('button, input, textarea, select, a')) return;
    const onHandle = Boolean(event.target.closest('[data-sheet-handle="true"]'));
    startDragState(event.clientY, 'header', true, onHandle);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleHeaderPointerMove = (event) => {
    if (dragRef.current.active && dragRef.current.source === 'header') trackDrag(event.clientY, true);
  };

  const handleHeaderPointerUp = () => {
    if (dragRef.current.source === 'header') finishDrag();
  };

  const handleBodyTouchStart = (event) => {
    const bodyEl = bodyRef.current;
    const touch = event.touches?.[0];
    if (!bodyEl || bodyEl.scrollTop > 0 || !touch || isInsideScrollableChild(event.target, bodyEl)) return;
    startDragState(touch.clientY, 'body-armed', false);
  };

  const handleBodyTouchMove = (event) => {
    const state = dragRef.current;
    const touch = event.touches?.[0];
    if (!touch || (state.source !== 'body-armed' && state.source !== 'body')) return;
    if (state.source === 'body-armed') {
      if (bodyRef.current?.scrollTop > 0 || touch.clientY - state.startY < -4) { state.source = null; return; }
      if (touch.clientY - state.startY > 10) { state.source = 'body'; state.active = true; }
      else return;
    }
    trackDrag(touch.clientY, false);
  };

  const handleBodyTouchEnd = () => {
    if (dragRef.current.source === 'body') finishDrag();
    else if (dragRef.current.source === 'body-armed') dragRef.current.source = null;
  };

  if (!isMounted) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none" role="dialog" aria-modal="true" aria-label={title || 'Modal'}>
        <button
          ref={scrimRef}
          type="button"
          aria-label="Close modal"
          onClick={requestDismiss}
          className={['fixed inset-0 bg-black/45 dark:bg-black/65 will-change-[opacity] focus:outline-none', open ? 'pointer-events-auto' : 'pointer-events-none'].join(' ')}
        />

        <div
          ref={sheetRef}
          className={[
            'relative z-10 w-full max-w-md flex flex-col will-change-transform',
            isGestureExpandMode && !isExpanded
              ? 'after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-12 after:bg-white dark:after:bg-[#14171D]'
              : '',
            isFullDetentMode || isExpanded
              ? 'h-[100dvh] max-h-[100dvh] rounded-t-[28px]'
              : 'max-h-[88dvh] rounded-t-[28px]',
            open ? 'pointer-events-auto' : 'pointer-events-none',
          ].join(' ')}
        >
          <div className="glass-sheet flex-1 min-h-0 flex flex-col overflow-hidden bg-white dark:bg-[#14171D] border-t border-slate-200/80 dark:border-white/8 rounded-t-[inherit] rounded-b-none">
          <div
            className="shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
            style={isExpanded ? { paddingTop: 'max(0.25rem, var(--safe-top))' } : undefined}
            onPointerDown={handleHeaderPointerDown}
            onPointerMove={handleHeaderPointerMove}
            onPointerUp={handleHeaderPointerUp}
            onPointerCancel={handleHeaderPointerUp}
          >
            <div data-sheet-handle="true" className="min-h-[40px] -mb-4 pt-2.5 flex items-start justify-center">
              <span className="w-10 h-1 rounded-full bg-slate-300/80 dark:bg-white/20" aria-hidden="true" />
            </div>

            <div className="flex items-start justify-between gap-3 px-5 pt-0.5 pb-3">
              <div className="flex items-center gap-3 min-w-0">
                {titleLeading}
                <div className="min-w-0">
                  <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">{title}</h2>
                  {subtitle && <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">{subtitle}</p>}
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

          <div
            ref={bodyRef}
            data-sheet-body="true"
            onTouchStart={handleBodyTouchStart}
            onTouchMove={handleBodyTouchMove}
            onTouchEnd={handleBodyTouchEnd}
            onTouchCancel={handleBodyTouchEnd}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-5 pt-4"
            style={{
              WebkitOverflowScrolling: 'touch',
              paddingBottom: isFullDetentMode && !isExpanded ? 'calc(18dvh + 32px + var(--safe-bottom))' : 'max(32px, calc(var(--safe-bottom) + 20px))',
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
        onDiscard={() => { setShowConfirm(false); onCloseRef.current?.(); }}
      />
    </>
  );
}
