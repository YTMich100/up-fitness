import React from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { SegmentedControl, SpringToggle } from './SettingsControls.jsx';

/**
 * Clean Preferences card inside Settings grouping Language, Theme, Default Unit,
 * Haptic Feedback, and Keep Screen Awake with smooth GPU-composited animations.
 */
export const SettingsPreferencesCard = React.memo(function SettingsPreferencesCard({
  language = 'en',
  theme = 'light',
  defaultUnit = 'Kg',
  hapticsEnabled = true,
  keepScreenAwake = true,
  onUpdatePrefs,
}) {
  const { t } = useI18n();

  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/8 p-4 space-y-3.5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {t('settings.preferences')}
      </h3>

      {/* Language 2-way sliding segmented control */}
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {t('settings.language')}
        </span>
        <SegmentedControl
          value={language}
          onChange={(next) => onUpdatePrefs?.({ language: next })}
          options={[
            { id: 'en', label: 'EN' },
            { id: 'da', label: 'DA' },
          ]}
        />
      </div>

      {/* Theme 3-way sliding segmented control */}
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {t('settings.theme')}
        </span>
        <SegmentedControl
          value={theme}
          onChange={(next) => onUpdatePrefs?.({ theme: next })}
          options={[
            { id: 'light', label: t('settings.themeLight') },
            { id: 'dark', label: t('settings.themeDark') },
            { id: 'system', label: t('settings.themeSystem') },
          ]}
        />
      </div>

      {/* Default Weight Unit 2-way sliding segmented control */}
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {t('settings.defaultUnit')}
        </span>
        <SegmentedControl
          value={defaultUnit}
          onChange={(next) => onUpdatePrefs?.({ defaultUnit: next })}
          options={[
            { id: 'Kg', label: 'kg' },
            { id: 'Lbs', label: 'lbs' },
          ]}
        />
      </div>

      <hr className="divider-dotted" />

      <SpringToggle
        checked={hapticsEnabled}
        onToggle={() => onUpdatePrefs?.({ hapticsEnabled: !hapticsEnabled })}
        label={t('settings.haptics')}
        subtitle={t('settings.hapticsSub')}
      />

      <SpringToggle
        checked={keepScreenAwake}
        onToggle={() => onUpdatePrefs?.({ keepScreenAwake: !keepScreenAwake })}
        label={t('settings.wakeLock')}
        subtitle={t('settings.wakeLockSub')}
      />
    </div>
  );
});
