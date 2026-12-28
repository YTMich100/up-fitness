import React from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { STORAGE_KEYS } from '../utils/storage.js';
import { SegmentedControl, SpringToggle } from './SettingsControls.jsx';
import { LiveModePreviewCard } from './LiveModePreviewCard.jsx';

/**
 * Clean Preferences card inside Settings grouping Language, Theme, Default Unit,
 * Haptic Feedback, and Keep Screen Awake with smooth GPU-composited animations.
 */
export const SettingsPreferencesCard = React.memo(function SettingsPreferencesCard({
  language = 'en',
  theme = 'light',
  defaultUnit = 'Kg',
  deltaMode = 'start',
  onChangeDeltaMode,
  liveSessionMode = 'exercise',
  hapticsEnabled = true,
  keepScreenAwake = true,
  onUpdatePrefs,
}) {
  const { t } = useI18n();

  const handleLiveModeChange = (next) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.hasSetLiveSessionMode, 'true');
    } catch {
      // Ignore storage access restrictions
    }
    onUpdatePrefs?.({ liveSessionMode: next });
  };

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

      {/* Default Improvement Mode 2-way sliding segmented control */}
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {t('settings.deltaMode')}
        </span>
        <SegmentedControl
          value={deltaMode}
          onChange={(next) => onChangeDeltaMode?.(next)}
          options={[
            { id: 'start', label: t('common.vsStart') },
            { id: 'last', label: t('common.vsLast') },
          ]}
        />
      </div>

      <hr className="divider-dotted" />

      {/* Live Session Style with live visual preview above the 3-way sliding control */}
      <div className="space-y-2.5">
        <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {t('settings.liveStyle')}
        </span>
        <LiveModePreviewCard mode={liveSessionMode} />
        <SegmentedControl
          value={liveSessionMode}
          onChange={handleLiveModeChange}
          options={[
            { id: 'sets', label: t('settings.liveStyleSets') },
            { id: 'exercise', label: t('settings.liveStyleExercise') },
            { id: 'none', label: t('settings.liveStyleNone') },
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
