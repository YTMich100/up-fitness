import React from 'react';
import {
  ICON_DOT_POINTS,
  DOTTED_ICONS,
  DOTTED_ICON_MAP,
} from '../constants/dottedIcons.js';

export { DOTTED_ICONS, DOTTED_ICON_MAP };

export const DottedIcon = React.memo(function DottedIcon({
  name = 'lightning',
  className = 'w-5 h-5',
}) {
  const points = ICON_DOT_POINTS[name] || ICON_DOT_POINTS.lightning;

  return (
    <svg viewBox="0 0 27 27" fill="none" className={className} aria-hidden="true">
      {points.map((pt) => (
        <circle
          key={pt.key}
          cx={pt.cx}
          cy={pt.cy}
          r={pt.r || 0.63}
          fill="currentColor"
        />
      ))}
    </svg>
  );
});
