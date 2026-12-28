import React from 'react';

const HOVER_ACCENT = {
  cyan: 'hover:shadow-[0_0_0_1px_rgba(6,182,212,0.28),0_18px_40px_-12px_rgba(6,182,212,0.22),inset_0_1px_1px_rgba(255,255,255,1)]',
  rose: 'hover:shadow-[0_0_0_1px_rgba(225,29,72,0.24),0_18px_40px_-12px_rgba(225,29,72,0.18),inset_0_1px_1px_rgba(255,255,255,1)]',
  indigo: 'hover:shadow-[0_0_0_1px_rgba(79,70,229,0.24),0_18px_40px_-12px_rgba(79,70,229,0.18),inset_0_1px_1px_rgba(255,255,255,1)]',
};

export function GlassCard({
  children,
  className = '',
  padding = 'p-4',
  interactive = false,
  pulse = false,
  accent = 'cyan',
  as: Component = 'div',
  ...props
}) {
  return (
    <Component
      className={[
        'glass-card rounded-3xl transition-all duration-200',
        padding,
        interactive
          ? `active:scale-[0.975] cursor-pointer hover:border-white ${HOVER_ACCENT[accent] || HOVER_ACCENT.cyan}`
          : '',
        pulse ? 'animate-cyan-pulse' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </Component>
  );
}
