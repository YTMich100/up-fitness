import React from 'react';
import { resolveSessionType } from '../constants/workouts.js';
import { WorkoutGlyph } from '../constants/glyphs.jsx';

const SIZE_MAP = {
  sm: { box: 'w-9 h-9 rounded-xl', icon: 'w-[19px] h-[19px]' },
  md: { box: 'w-11 h-11 rounded-2xl', icon: 'w-[22px] h-[22px]' },
  lg: { box: 'w-12 h-12 rounded-2xl', icon: 'w-[26px] h-[26px]' },
};

export const GlyphBadge = React.memo(function GlyphBadge({
  type,
  sessionType,
  sessionTypes,
  size = 'md',
  onClick,
  title,
  className = '',
}) {
  const meta = sessionType || resolveSessionType(type, sessionTypes);
  const dims = SIZE_MAP[size] || SIZE_MAP.md;

  const classes = [
    'inline-flex items-center justify-center border border-black/5 dark:border-white/10 shrink-0 transition-transform duration-150',
    dims.box,
    meta.chipBg || meta.bg,
    meta.glyph,
    onClick ? 'cursor-pointer active:scale-[0.92] hover:-translate-y-0.5' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={title || meta.label}
        className={classes}
      >
        <WorkoutGlyph icon={meta.icon} type={meta.id} className={dims.icon} />
      </button>
    );
  }

  return (
    <span className={classes} title={title} aria-hidden="true">
      <WorkoutGlyph icon={meta.icon} type={meta.id} className={dims.icon} />
    </span>
  );
});
