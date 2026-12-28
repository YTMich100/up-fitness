import React from 'react';

/**
 * Hardware-like GPU-composited segmented control with a smoothly sliding active pill.
 */
export const SegmentedControl = React.memo(function SegmentedControl({
  options = [],
  value,
  onChange,
  activeTextClass = 'text-cyan-700 dark:text-cyan-300',
  trackClass = 'bg-slate-200/60 dark:bg-black/35',
  pillClass = 'bg-white dark:bg-[#2A303E] shadow-xs',
  buttonHeight = 'min-h-[38px]',
  sizeClass = 'text-xs',
}) {
  const count = Math.max(1, options.length);
  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.id === value)
  );

  return (
    <div
      className={`relative grid rounded-full p-1 ${trackClass}`}
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1 bottom-1 left-1 rounded-full will-change-transform ${pillClass}`}
        style={{
          width: `calc((100% - 8px) / ${count})`,
          transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
          transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange?.(opt.id)}
            aria-pressed={active}
            className={[
              `relative z-10 ${buttonHeight} ${sizeClass} rounded-full font-bold transition-colors duration-150 active:scale-95 outline-none focus:outline-none`,
              active
                ? activeTextClass
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200',
            ].join(' ')}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
});

/**
 * Tactile spring-animated toggle switch using strictly GPU-composited thumb motion.
 */
export const SpringToggle = React.memo(function SpringToggle({
  checked = false,
  onToggle,
  label,
  subtitle,
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          {label}
        </div>
        {subtitle && (
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {subtitle}
          </div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={[
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ease-out active:scale-95 outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40',
          checked ? 'bg-[#0891B2]' : 'bg-slate-300 dark:bg-white/20',
        ].join(' ')}
      >
        <span
          aria-hidden="true"
          className="inline-block h-6 w-6 rounded-full bg-white shadow-sm will-change-transform"
          style={{
            transform: `translate3d(${checked ? '20px' : '0px'}, 0, 0)`,
            transition: 'transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        />
      </button>
    </div>
  );
});
