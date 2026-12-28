import React from 'react';

/**
 * Static, crisp 5x5 Dot-Matrix upward chevron inside a frosted glass bezel.
 * Zero looping/flashing animations.
 */
const MATRIX_COORDS = [6, 13, 20, 27, 34];

const LIT_DOTS = new Set([
  '0,2',
  '1,1', '1,2', '1,3',
  '2,0', '2,2', '2,4',
  '3,2',
  '4,2',
]);

export function DotMatrixLogo({ className = 'w-11 h-11' }) {
  return (
    <div
      className={[
        'led-bezel relative rounded-2xl flex items-center justify-center shrink-0 overflow-hidden',
        className,
      ].join(' ')}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 40 40"
        className="w-[30px] h-[30px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {MATRIX_COORDS.map((cy, row) =>
          MATRIX_COORDS.map((cx, col) => {
            const isLit = LIT_DOTS.has(`${row},${col}`);
            return (
              <circle
                key={`${row}-${col}`}
                cx={cx}
                cy={cy}
                r={isLit ? 2.25 : 1.95}
                fill={
                  isLit
                    ? row <= 1
                      ? '#0284C7'
                      : '#06B6D4'
                    : 'rgba(148, 163, 184, 0.25)'
                }
              />
            );
          })
        )}
      </svg>
    </div>
  );
}
