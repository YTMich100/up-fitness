import React from 'react';
import { ICON_GRIDS } from '../constants/iconGrids.js';

/**
 * Full-height dot-matrix up arrow clipped down its exact centerline (cx = 75)
 * and anchored flush to the right edge of the Total Sessions hero card.
 */
export const HeroArrowMatrix = React.memo(function HeroArrowMatrix() {
  const rows = ICON_GRIDS.up;
  return (
    <svg
      aria-hidden="true"
      viewBox="10 0 70 150"
      preserveAspectRatio="xMaxYMid meet"
      className="pointer-events-none absolute right-0 inset-y-0 h-full w-auto text-white opacity-[0.22] select-none"
      fill="none"
    >
      {rows.map((rowStr, rIdx) =>
        rowStr.split('').map((cell, cIdx) => {
          if (cell !== '1') return null;
          return (
            <circle
              key={`${rIdx}-${cIdx}`}
              cx={5 + cIdx * 10}
              cy={5 + rIdx * 10}
              r={3.8}
              fill="currentColor"
            />
          );
        })
      )}
    </svg>
  );
});
