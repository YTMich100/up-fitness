import React from 'react';
import { BottomSheet } from './BottomSheet.jsx';

function ShareGlyph({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="m8 7 4-4 4 4" />
      <path d="M6 12v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7" />
    </svg>
  );
}

function AddSquareGlyph({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M12 8v8" />
      <path d="M8 12h8" />
    </svg>
  );
}

export function IosInstallSheet({ open, onClose, onOpenApp }) {
  const handleOpenInBrowser = () => {
    onClose?.();
    onOpenApp?.();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Install UP!"
    >
      <div className="space-y-4 pt-1">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Add UP! to your iPhone or iPad home screen for full-screen, offline access with no browser bar.
        </p>

        <div className="space-y-2.5">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] p-3.5">
            <span className="font-dot text-sm text-cyan-700 dark:text-cyan-300 bg-cyan-500/12 dark:bg-cyan-500/20 w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
              01
            </span>
            <p className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug">
              Tap the <span className="font-bold">Share</span> button in Safari&apos;s toolbar.
            </p>
            <span className="w-9 h-9 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-white/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
              <ShareGlyph className="w-4.5 h-4.5" />
            </span>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.04] p-3.5">
            <span className="font-dot text-sm text-cyan-700 dark:text-cyan-300 bg-cyan-500/12 dark:bg-cyan-500/20 w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
              02
            </span>
            <p className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug">
              Scroll down and tap <span className="font-bold">&quot;Add to Home Screen&quot;</span>, then tap Add.
            </p>
            <span className="w-9 h-9 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-white/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
              <AddSquareGlyph className="w-4.5 h-4.5" />
            </span>
          </div>
        </div>

        <div className="pt-2 flex flex-col gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cyan-cta w-full min-h-[48px] rounded-full text-sm font-bold tracking-tight active:scale-[0.98] transition"
          >
            Got it
          </button>
          <button
            type="button"
            onClick={handleOpenInBrowser}
            className="w-full min-h-[44px] rounded-full text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-400 transition active:scale-[0.98]"
          >
            Open in Browser
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
