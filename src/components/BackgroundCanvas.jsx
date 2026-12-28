import React, { useEffect, useRef } from 'react';

/**
 * Per-page dot color and halftone geometry profiles.
 * Both `dotRgb` and `dotProfile` lerp smoothly on view change (0% idle CPU at rest).
 */
const VIEW_CONFIGS = {
  home: {
    dotRgb: [6, 182, 212], // #06B6D4 Cyan/Sky
    secondaryRgb: [56, 189, 248], // #38BDF8 Sky
    dotProfile: { maxRadius: 6.5, minRadius: 1.0, focalX: 0.9, focalY: 0.08 },
  },
  lifts: {
    dotRgb: [239, 68, 68], // #EF4444 Vibrant Red/Rose
    secondaryRgb: [244, 63, 94], // #F43F5E Rose
    dotProfile: { maxRadius: 5.5, minRadius: 1.0, focalX: 0.15, focalY: 0.08 },
  },
  stats: {
    dotRgb: [217, 119, 6], // #D97706 Warm Amber
    secondaryRgb: [245, 158, 11], // #F59E0B Amber
    dotProfile: { maxRadius: 5.0, minRadius: 1.2, focalX: 0.5, focalY: 0.05 },
  },
  session: {
    dotRgb: [2, 132, 199], // #0284C7 Deep Ocean Cyan
    secondaryRgb: [34, 211, 238], // #22D3EE Cyan
    dotProfile: { maxRadius: 6.0, minRadius: 1.0, focalX: 0.8, focalY: 0.12 },
  },
};

const SPACING = 24;
const DURATION_MS = 240;
const WAVE_WIDTH = 0.28;
const MAX_CANVAS_HEIGHT = 3600;

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(from, to, t) {
  return [
    Math.round(lerp(from[0], to[0], t)),
    Math.round(lerp(from[1], to[1], t)),
    Math.round(lerp(from[2], to[2], t)),
  ];
}

function cloneConfig(view) {
  const cfg = VIEW_CONFIGS[view] || VIEW_CONFIGS.home;
  return {
    dotRgb: [...cfg.dotRgb],
    secondaryRgb: [...cfg.secondaryRgb],
    maxRadius: cfg.dotProfile.maxRadius,
    minRadius: cfg.dotProfile.minRadius,
    focalX: cfg.dotProfile.focalX,
    focalY: cfg.dotProfile.focalY,
  };
}

function renderScene(ctx, width, height, refHeight, state, wavePos, isDark = false) {
  const { dotRgb, secondaryRgb, maxRadius, minRadius, focalX, focalY } = state;
  const [pR, pG, pB] = dotRgb;
  const [sR, sG, sB] = secondaryRgb;

  // Base canvas: luminous ice-white in light mode, deep obsidian charcoal in dark mode
  const baseFill = isDark ? '#0B0D10' : '#F6FAFF';
  const fadeZero = isDark ? 'rgba(11, 13, 16, 0)' : 'rgba(246, 250, 255, 0)';
  ctx.fillStyle = baseFill;
  ctx.fillRect(0, 0, width, height);

  // Ambient directional glow anchored to the top of the document (scrolls with content)
  const maxDim = Math.max(width, refHeight);
  const bloomA = ctx.createRadialGradient(
    width * focalX,
    refHeight * focalY,
    0,
    width * focalX,
    refHeight * focalY,
    maxDim * 0.65
  );
  bloomA.addColorStop(0, `rgba(${pR}, ${pG}, ${pB}, ${isDark ? 0.16 : 0.28})`);
  bloomA.addColorStop(0.45, `rgba(${sR}, ${sG}, ${sB}, ${isDark ? 0.07 : 0.14})`);
  bloomA.addColorStop(1, fadeZero);
  ctx.fillStyle = bloomA;
  ctx.fillRect(0, 0, width, height);

  const bloomB = ctx.createRadialGradient(
    width * (1 - focalX * 0.55),
    refHeight * 0.02,
    0,
    width * (1 - focalX * 0.55),
    refHeight * 0.02,
    maxDim * 0.45
  );
  bloomB.addColorStop(0, `rgba(${sR}, ${sG}, ${sB}, ${isDark ? 0.09 : 0.16})`);
  bloomB.addColorStop(0.55, `rgba(${pR}, ${pG}, ${pB}, ${isDark ? 0.03 : 0.05})`);
  bloomB.addColorStop(1, fadeZero);
  ctx.fillStyle = bloomB;
  ctx.fillRect(0, 0, width, height);

  // Soft radial veil behind the left-aligned page title zone
  const colLeft = Math.max(0, (width - 440) / 2);
  const titleX = colLeft + 88;
  const titleY = 44;
  const titleVeil = ctx.createRadialGradient(titleX, titleY, 0, titleX, titleY, 175);
  titleVeil.addColorStop(
    0,
    isDark ? 'rgba(11, 13, 16, 0.58)' : 'rgba(246, 250, 255, 0.46)'
  );
  titleVeil.addColorStop(1, fadeZero);
  ctx.fillStyle = titleVeil;
  ctx.fillRect(0, 0, width, height);

  // Fixed-position dot grid anchored to top edge so dots never shift when height changes
  const cols = Math.ceil(width / SPACING) + 1;
  const rows = Math.ceil(height / SPACING) + 1;
  const offsetX = (width - (cols - 1) * SPACING) / 2;
  const offsetY = 12;
  const isRippling = wavePos >= 0 && wavePos <= 1.35;
  const radiusSpan = Math.max(0.01, maxRadius - minRadius);
  const maskRx = 190;
  const maskRy = 88;

  for (let r = 0; r < rows; r++) {
    const y = offsetY + r * SPACING;
    if (y > height + SPACING) break;
    const nyClamped = Math.max(0, y / Math.max(1, refHeight));

    for (let c = 0; c < cols; c++) {
      const x = offsetX + c * SPACING;
      const nx = Math.max(0, Math.min(1, x / Math.max(1, width)));

      const dist = Math.hypot(nx - focalX, (nyClamped - focalY) * 1.12);
      const proximity = Math.max(0, 1 - dist / 1.05);
      const upperBand = Math.max(0, 1 - nyClamped * 1.45) * 0.22;
      const blend = Math.max(0, Math.min(1, Math.pow(proximity, 1.38) + upperBand));

      // Subtle fixed halftone ripple modulation so clusters feel organic
      const band = (Math.sin(x * 0.011 + y * 0.009) + 1) * 0.5;
      const baseRadius = minRadius + blend * radiusSpan * (0.86 + 0.14 * band);

      // Smooth +28% ripple wave radiating away from the new focal point on shift
      let swell = 0;
      if (isRippling) {
        const waveDist = Math.abs(Math.min(1.05, dist) - wavePos);
        if (waveDist < WAVE_WIDTH) {
          swell = Math.cos((waveDist / WAVE_WIDTH) * (Math.PI / 2));
        }
      }

      // Smooth elliptical fade behind the top-left header title zone
      const titleDist = Math.hypot((x - titleX) / maskRx, (y - titleY) / maskRy);
      const tMask = Math.min(1, Math.max(0, titleDist));
      const smoothMask = tMask * tMask * (3 - 2 * tMask);

      const radius = baseRadius * (1 + swell * 0.28) * (0.76 + 0.24 * smoothMask);
      const normSize = Math.max(0, Math.min(1, (baseRadius - minRadius) / radiusSpan));
      const rawAlpha = isDark
        ? Math.min(0.4, 0.07 + normSize * 0.25 + swell * 0.08)
        : Math.min(0.62, 0.13 + normSize * 0.43 + swell * 0.14);
      const alpha = rawAlpha * (0.26 + 0.74 * smoothMask);

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pR}, ${pG}, ${pB}, ${alpha})`;
      ctx.fill();
    }
  }
}

export function BackgroundCanvas({ activeView = 'home', isDark = false }) {
  const canvasRef = useRef(null);
  const currentRef = useRef(cloneConfig(activeView));
  const rafRef = useRef(null);
  const mountedRef = useRef(false);
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;
  const sizeRef = useRef({ width: 0, height: 0, refHeight: 0, dpr: 1 });

  const syncCanvasSize = (canvas, ctx) => {
    const parent = canvas.parentElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, parent ? parent.clientWidth : window.innerWidth);
    const refHeight = Math.max(window.innerHeight, 640);
    const rawHeight = parent ? Math.max(window.innerHeight, parent.offsetHeight) : window.innerHeight;
    const height = Math.min(Math.max(1, rawHeight), MAX_CANVAS_HEIGHT);

    const prev = sizeRef.current;
    const changed =
      prev.width !== width ||
      prev.height !== height ||
      prev.refHeight !== refHeight ||
      prev.dpr !== dpr;

    if (changed) {
      sizeRef.current = { width, height, refHeight, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    return { width, height, refHeight, changed };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeAndPaint = () => {
      const { width, height, refHeight } = syncCanvasSize(canvas, ctx);
      renderScene(ctx, width, height, refHeight, currentRef.current, -1, isDarkRef.current);
    };

    resizeAndPaint();

    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      ro = new ResizeObserver(() => {
        const { width, height, refHeight, changed } = syncCanvasSize(canvas, ctx);
        if (changed) {
          renderScene(ctx, width, height, refHeight, currentRef.current, -1, isDarkRef.current);
        }
      });
      ro.observe(canvas.parentElement);
    }

    window.addEventListener('resize', resizeAndPaint);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', resizeAndPaint);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mountedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height, refHeight } = syncCanvasSize(canvas, ctx);
    renderScene(ctx, width, height, refHeight, currentRef.current, -1, isDark);
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const target = cloneConfig(activeView);
    const { width, height, refHeight } = syncCanvasSize(canvas, ctx);

    if (!mountedRef.current) {
      mountedRef.current = true;
      currentRef.current = target;
      renderScene(ctx, width, height, refHeight, target, -1, isDarkRef.current);
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (reducedMotion) {
      currentRef.current = target;
      renderScene(ctx, width, height, refHeight, target, -1, isDarkRef.current);
      return;
    }

    const start = {
      dotRgb: [...currentRef.current.dotRgb],
      secondaryRgb: [...currentRef.current.secondaryRgb],
      maxRadius: currentRef.current.maxRadius,
      minRadius: currentRef.current.minRadius,
      focalX: currentRef.current.focalX,
      focalY: currentRef.current.focalY,
    };
    const startTime = performance.now();

    const frame = (now) => {
      const rawT = Math.min(1, (now - startTime) / DURATION_MS);
      const eased = easeOutCubic(rawT);

      const blended = {
        dotRgb: lerpRgb(start.dotRgb, target.dotRgb, eased),
        secondaryRgb: lerpRgb(start.secondaryRgb, target.secondaryRgb, eased),
        maxRadius: lerp(start.maxRadius, target.maxRadius, eased),
        minRadius: lerp(start.minRadius, target.minRadius, eased),
        focalX: lerp(start.focalX, target.focalX, eased),
        focalY: lerp(start.focalY, target.focalY, eased),
      };
      currentRef.current = blended;

      const s = sizeRef.current;
      renderScene(
        ctx,
        s.width || width,
        s.height || height,
        s.refHeight || refHeight,
        blended,
        rawT < 1 ? rawT * 1.35 : -1,
        isDarkRef.current
      );

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(frame);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeView]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-x-0 top-0 z-0 pointer-events-none"
    />
  );
}
