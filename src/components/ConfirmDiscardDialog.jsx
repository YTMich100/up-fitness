import React from 'react';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Centered frosted confirmation dialog shown when dismissing an unsaved
 * Add/Edit Split or Add/Edit Lift form.
 */
export function ConfirmDiscardDialog({
  open,
  title,
  subtitle,
  onKeepEditing,
  onDiscard,
}) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-5 bg-black/45 dark:bg-black/65"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="discard-dialog-title"
      aria-describedby="discard-dialog-desc"
    >
      <div className="w-full max-w-[320px] rounded-3xl bg-white dark:bg-[#181B22] border border-slate-200/80 dark:border-white/10 shadow-xl p-5 space-y-4 text-center">
        <div className="space-y-1.5">
          <h3
            id="discard-dialog-title"
            className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            {title || t('confirm.defaultTitle')}
          </h3>
          <p
            id="discard-dialog-desc"
            className="text-xs leading-relaxed text-slate-500 dark:text-slate-400"
          >
            {subtitle || t('confirm.defaultSub')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onKeepEditing}
            className="min-h-[44px] px-3 rounded-full text-xs font-bold bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-slate-200/80 dark:hover:bg-white/15 active:scale-[0.97] transition outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40"
          >
            {t('common.keepEditing')}
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="min-h-[44px] px-3 rounded-full text-xs font-bold bg-rose-500 text-white hover:bg-rose-600 active:scale-[0.97] transition outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
          >
            {t('common.discard')}
          </button>
        </div>
      </div>
    </div>
  );
}
