import React, { useState } from 'react';
import { CloseIcon, DownloadIcon } from '../constants/glyphs.jsx';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Compact hardware-styled reminder banner shown on Home after 10+ sessions
 * without a fresh backup code.
 */
export function BackupReminderBanner({
  sessionsSinceLastBackup = 10,
  onCopyCode,
  onDismiss,
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const code = onCopyCode?.();
    if (!code) return;
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // Code still returned & counter reset; toast confirms action
    }
    setCopied(true);
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#14171D] border border-amber-300/80 dark:border-amber-500/30 shadow-xs px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          aria-hidden="true"
          className="w-2 h-2 rounded-full bg-amber-500 shrink-0"
        />
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
            {copied ? t('backup.copied') : t('backup.due')}
          </div>
          <div className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {t('backup.sinceLast', { count: sessionsSinceLastBackup })}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[36px] px-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold inline-flex items-center gap-1.5 active:scale-[0.96] transition outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40"
        >
          <DownloadIcon className="w-3.5 h-3.5" />
          <span>{t('backup.copyCode')}</span>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('backup.dismiss')}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 active:scale-95 transition"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
