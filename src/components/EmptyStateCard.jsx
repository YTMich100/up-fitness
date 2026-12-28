import React from 'react';
import { GlassCard } from './GlassCard.jsx';
import { PlusIcon, UpSparkIcon } from '../constants/glyphs.jsx';

export function EmptyStateCard({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  accent = 'cyan',
}) {
  const isRose = accent === 'rose';

  return (
    <GlassCard className="text-center py-8 px-6">
      <div
        className={[
          'mx-auto mb-3.5 w-14 h-14 rounded-2xl bg-slate-50 dark:bg-white/8 border border-slate-200/70 dark:border-white/10 flex items-center justify-center shadow-xs',
          isRose ? 'text-rose-600 dark:text-rose-400' : 'text-cyan-600 dark:text-cyan-400',
        ].join(' ')}
      >
        {icon || <UpSparkIcon className="w-7 h-7" />}
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">{title}</h3>
      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 mt-1.5 max-w-[260px] mx-auto">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={[
            'mt-5 inline-flex items-center justify-center gap-1.5 min-h-[46px] px-5 rounded-full text-sm font-semibold active:scale-[0.98] focus:outline-none focus-visible:ring-2',
            isRose
              ? 'rose-cta focus-visible:ring-rose-500/40'
              : 'cyan-cta focus-visible:ring-cyan-500/40',
          ].join(' ')}
        >
          <PlusIcon className="w-4 h-4 text-white" />
          <span>{actionLabel}</span>
        </button>
      )}
    </GlassCard>
  );
}
