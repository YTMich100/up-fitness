import React, { useEffect, useState } from 'react';
import { BottomSheet } from './BottomSheet.jsx';
import { LiveModePreviewCard } from './LiveModePreviewCard.jsx';
import { CheckIcon } from '../constants/glyphs.jsx';
import { useI18n } from '../hooks/useI18n.jsx';

const MODE_OPTIONS = [
  {
    id: 'sets',
    titleKey: 'onboarding.setsTitle',
    descKey: 'onboarding.setsDesc',
  },
  {
    id: 'exercise',
    titleKey: 'onboarding.exerciseTitle',
    descKey: 'onboarding.exerciseDesc',
    isDefault: true,
  },
  {
    id: 'none',
    titleKey: 'onboarding.noneTitle',
    descKey: 'onboarding.noneDesc',
  },
];

/**
 * First-load bottom sheet shown once on /app so users choose how they want
 * to track live workouts (Every Set, Per Exercise, or No Checkboxes).
 */
export const LiveModeOnboardingModal = React.memo(function LiveModeOnboardingModal({
  open,
  initialMode = 'exercise',
  onConfirm,
}) {
  const { t } = useI18n();
  const [draftMode, setDraftMode] = useState(initialMode);

  useEffect(() => {
    if (open) setDraftMode(initialMode || 'exercise');
  }, [open, initialMode]);

  const handleConfirm = () => {
    onConfirm?.(draftMode);
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleConfirm}
      title={t('onboarding.liveStyleTitle')}
    >
      <div className="space-y-4 pt-1">
        <LiveModePreviewCard mode={draftMode} />

        <div className="space-y-2">
          {MODE_OPTIONS.map((option) => {
            const selected = draftMode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setDraftMode(option.id)}
                className={[
                  'w-full rounded-2xl border p-3.5 text-left flex items-center justify-between gap-3 transition-colors duration-150 active:scale-[0.99] outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40',
                  selected
                    ? 'border-[#0891B2] bg-cyan-50/80 dark:bg-cyan-500/15 dark:border-cyan-400/70'
                    : 'border-slate-200/85 dark:border-white/10 bg-slate-50/80 dark:bg-[#1B1F28] hover:bg-slate-100/80 dark:hover:bg-[#222733]',
                ].join(' ')}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={[
                        'text-sm font-bold leading-snug',
                        selected
                          ? 'text-cyan-900 dark:text-cyan-100'
                          : 'text-slate-900 dark:text-slate-100',
                      ].join(' ')}
                    >
                      {t(option.titleKey)}
                    </span>
                    {option.isDefault && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold leading-none bg-cyan-500/15 dark:bg-cyan-400/20 text-cyan-700 dark:text-cyan-300">
                        {t('onboarding.defaultBadge')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">
                    {t(option.descKey)}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={[
                    'w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors duration-150',
                    selected
                      ? 'bg-[#0891B2] dark:bg-cyan-400 text-white dark:text-slate-950'
                      : 'bg-slate-200/80 dark:bg-white/10',
                  ].join(' ')}
                >
                  {selected && <CheckIcon className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5 pt-1">
          <p className="text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t('onboarding.liveStyleHint')}
          </p>
          <button
            type="button"
            onClick={handleConfirm}
            className="cyan-cta w-full min-h-[50px] rounded-full text-[15px] font-bold tracking-tight active:scale-[0.98] transition"
          >
            {t('onboarding.continue')}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
});
