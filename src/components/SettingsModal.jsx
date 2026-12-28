import React, { useEffect, useMemo, useState } from 'react';
import { BottomSheet } from './BottomSheet.jsx';
import { GlyphBadge } from './GlyphBadge.jsx';
import { SettingsPreferencesCard } from './SettingsPreferencesCard.jsx';
import { SegmentedControl, SpringToggle } from './SettingsControls.jsx';
import { hydrateSessionType } from '../constants/workouts.js';
import { useI18n } from '../hooks/useI18n.jsx';
import { NO_AUTOFILL_PROPS } from '../utils/inputProps.js';
import {
  DownloadIcon,
  UploadIcon,
  TrashIcon,
  PlusIcon,
  EditIcon,
} from '../constants/glyphs.jsx';

export const SettingsModal = React.memo(function SettingsModal({
  open,
  onClose,
  deltaMode,
  onChangeDeltaMode,
  displayName = '',
  onChangeDisplayName,
  showHomeInsight = true,
  onChangeShowHomeInsight,
  theme = 'light',
  language = 'en',
  defaultUnit = 'Kg',
  liveSessionMode = 'exercise',
  hapticsEnabled = true,
  keepScreenAwake = true,
  backupReminderEnabled = true,
  sessionsSinceLastBackup = 0,
  onUpdatePrefs,
  sessionTypes = [],
  onOpenNewSplit,
  onEditSplit,
  onExport,
  onImport,
  onResetAll,
  onOpenPrivacy,
  pwaInstall,
}) {
  const { t } = useI18n();
  const [exportedCode, setExportedCode] = useState('');
  const [pasteCode, setPasteCode] = useState('');
  const [status, setStatus] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showBelowFold, setShowBelowFold] = useState(false);

  useEffect(() => {
    if (!open) {
      const resetTimer = setTimeout(() => setShowBelowFold(false), 160);
      return () => clearTimeout(resetTimer);
    }
    setExportedCode('');
    setPasteCode('');
    setStatus(null);
    setConfirmReset(false);
    const foldTimer = setTimeout(() => setShowBelowFold(true), 190);
    return () => clearTimeout(foldTimer);
  }, [open]);

  const handleCopyDataCode = async () => {
    const code = onExport?.();
    if (!code) return;
    setExportedCode(code);
    try {
      await navigator.clipboard?.writeText(code);
      setStatus({ ok: true, text: t('settings.codeCopied') });
    } catch {
      setStatus({ ok: true, text: t('settings.codeGenerated') });
    }
  };

  const handleRestoreCode = () => {
    const result = onImport(pasteCode);
    if (result?.ok) {
      setPasteCode('');
      setStatus({
        ok: true,
        text: t('settings.restoreOk', {
          sessions: result.sessionsCount,
          exercises: result.exercisesCount,
        }),
      });
    } else {
      setStatus({ ok: false, text: result?.error || t('settings.restoreErr') });
    }
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onResetAll();
    setConfirmReset(false);
    setStatus({ ok: true, text: t('settings.resetOk') });
  };

  const hydratedSplits = useMemo(
    () => sessionTypes.map(hydrateSessionType),
    [sessionTypes]
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t('settings.title')}
    >
      <div className="space-y-4 pb-3">
        {/* Install App Card (hidden automatically when running standalone) */}
        {pwaInstall && !pwaInstall.isStandalone && (
          <div className="rounded-2xl bg-cyan-50/75 dark:bg-cyan-500/12 border border-cyan-200/80 dark:border-cyan-500/30 p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-800 dark:text-cyan-300">
              {t('settings.installTitle')}
            </h3>
            <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
              {t('settings.installDesc')}
            </p>
            {pwaInstall.canInstall ? (
              <button
                type="button"
                onClick={pwaInstall.promptInstall}
                className="cyan-cta w-full min-h-[44px] rounded-full px-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                <DownloadIcon className="w-4 h-4" />
                <span>{t('settings.installBtn')}</span>
              </button>
            ) : (
              <p className="text-[11px] font-semibold text-cyan-800 dark:text-cyan-200">
                {pwaInstall.isIos
                  ? t('settings.installIosHint')
                  : t('settings.installBrowserHint')}
              </p>
            )}
          </div>
        )}

        {/* Preferences: Language, Theme, Default Unit, Live Style, Haptics, Keep Screen Awake */}
        <SettingsPreferencesCard
          language={language}
          theme={theme}
          defaultUnit={defaultUnit}
          liveSessionMode={liveSessionMode}
          hapticsEnabled={hapticsEnabled}
          keepScreenAwake={keepScreenAwake}
          onUpdatePrefs={onUpdatePrefs}
        />

        {showBelowFold && (
        <>
        {/* Profile & Homepage Greeting */}
        <div
          className="rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/8 p-4 space-y-3.5"
          style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 160px' }}
        >
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('settings.profileHome')}
          </h3>

          <div className="space-y-1.5">
            <label
              htmlFor="up_profile_name_x1"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {t('settings.displayName')}
            </label>
            <input
              id="up_profile_name_x1"
              type="search"
              name="field_profile_alias_x1"
              {...NO_AUTOFILL_PROPS}
              autoCapitalize="words"
              maxLength={40}
              value={displayName}
              onChange={(e) => onChangeDisplayName?.(e.target.value)}
              placeholder={t('settings.displayNamePlaceholder')}
              className="glass-input w-full min-h-[44px] rounded-2xl px-3.5 text-sm font-medium"
            />
          </div>

          <hr className="divider-dotted" />

          <SpringToggle
            checked={showHomeInsight}
            onToggle={() => onChangeShowHomeInsight?.(!showHomeInsight)}
            label={t('settings.homeGreeting')}
            subtitle={t('settings.homeGreetingSub')}
          />
        </div>

        {/* Manage Session Splits */}
        <div className="rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/8 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('settings.sessionSplits')}
            </h3>
            {onOpenNewSplit && (
              <button
                type="button"
                onClick={onOpenNewSplit}
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 dark:text-cyan-300 px-2.5 py-1 rounded-full bg-white dark:bg-white/8 border border-slate-200/80 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/12 active:scale-[0.96]"
              >
                <PlusIcon className="w-3.5 h-3.5" />
                <span>{t('common.newSplit')}</span>
              </button>
            )}
          </div>
          <div className="space-y-1.5">
            {hydratedSplits.map((split) => (
              <button
                key={split.id}
                type="button"
                onClick={() => onEditSplit?.(split)}
                className="w-full min-h-[48px] px-2.5 py-1.5 rounded-2xl bg-white dark:bg-[#14171D] border border-slate-200/70 dark:border-white/8 hover:bg-slate-100/70 dark:hover:bg-[#1F2430] flex items-center justify-between gap-2.5 text-left active:scale-[0.98] transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <GlyphBadge sessionType={split} size="sm" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {split.label}
                    </div>
                    <div className="tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      {split.totalSets} {split.totalSets === 1 ? t('common.set') : t('common.sets')} ·{' '}
                      {split.targets.length} {split.targets.length === 1 ? t('common.target') : t('common.targets')}
                    </div>
                  </div>
                </div>
                <EditIcon className="w-4 h-4 text-slate-400 shrink-0 mr-1" />
              </button>
            ))}
          </div>
        </div>

        {/* Default delta mode */}
        <div className="rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/8 p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('settings.deltaMode')}
          </h3>
          <SegmentedControl
            value={deltaMode}
            onChange={(next) => onChangeDeltaMode(next)}
            buttonHeight="min-h-[40px]"
            options={[
              { id: 'start', label: t('common.vsStart') },
              { id: 'last', label: t('common.vsLast') },
            ]}
          />
        </div>

        {/* User Data Backup & Restore */}
        <div className="rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/8 p-4 space-y-3">
          <div className="space-y-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('settings.userData')}
            </h3>
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {t('settings.userDataDesc')}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyDataCode}
            className="cyan-cta w-full min-h-[46px] rounded-full px-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.98]"
          >
            <DownloadIcon className="w-4 h-4" />
            <span>{t('settings.copyDataCode')}</span>
          </button>

          {exportedCode && (
            <textarea
              readOnly
              rows={2}
              value={exportedCode}
              onFocus={(e) => e.target.select()}
              aria-label={t('settings.copyDataCode')}
              className="font-mono-tech w-full rounded-xl bg-white dark:bg-[#14171D] border border-cyan-200/90 dark:border-cyan-500/30 px-3 py-2 text-[11px] text-slate-700 dark:text-slate-200 resize-none break-all focus:outline-none"
            />
          )}

          <div className="space-y-2 pt-1">
            <textarea
              rows={2}
              name="field_restore_code_x1"
              value={pasteCode}
              onChange={(e) => setPasteCode(e.target.value)}
              {...NO_AUTOFILL_PROPS}
              placeholder={t('settings.pasteCodePlaceholder')}
              aria-label={t('settings.pasteCodePlaceholder')}
              className="glass-input font-mono-tech w-full rounded-xl px-3 py-2 text-[11px] resize-none"
            />
            <button
              type="button"
              onClick={handleRestoreCode}
              disabled={!pasteCode.trim()}
              className="w-full min-h-[44px] rounded-full px-3 text-xs font-semibold inline-flex items-center justify-center gap-1.5 bg-white dark:bg-white/8 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/12 disabled:opacity-45 active:scale-[0.98] transition-all duration-150 ease-out"
            >
              <UploadIcon className="w-4 h-4" />
              <span>{t('settings.restoreData')}</span>
            </button>
          </div>

          <hr className="divider-dotted" />

          <SpringToggle
            checked={backupReminderEnabled}
            onToggle={() => onUpdatePrefs?.({ backupReminderEnabled: !backupReminderEnabled })}
            label={t('settings.backupReminder')}
            subtitle={t('settings.backupReminderSub', { count: sessionsSinceLastBackup })}
          />

          {status && (
            <p
              className={[
                'text-xs font-semibold rounded-xl px-3 py-2 border',
                status.ok
                  ? 'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-200 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-300'
                  : 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-300',
              ].join(' ')}
            >
              {status.text}
            </p>
          )}
        </div>

        {/* How UP! Works */}
        <div className="rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/8 p-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t('settings.howTitle')}
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2] dark:bg-cyan-400 mt-1.5 shrink-0" />
              <span>
                <strong className="text-slate-800 dark:text-slate-200">{t('settings.howFlexibleTitle')}</strong>{' '}
                {t('settings.howFlexibleDesc')}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2] dark:bg-cyan-400 mt-1.5 shrink-0" />
              <span>
                <strong className="text-slate-800 dark:text-slate-200">{t('settings.howLinkedTitle')}</strong>{' '}
                {t('settings.howLinkedDesc')}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2] dark:bg-cyan-400 mt-1.5 shrink-0" />
              <span>
                <strong className="text-slate-800 dark:text-slate-200">{t('settings.howBackupTitle')}</strong>{' '}
                {t('settings.howBackupDesc')}
              </span>
            </li>
          </ul>
        </div>

        {onOpenPrivacy && (
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onOpenPrivacy();
            }}
            className="w-full min-h-[42px] rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/8 hover:text-cyan-700 dark:hover:text-cyan-300 transition active:scale-[0.98]"
          >
            {t('settings.privacyPolicy')}
          </button>
        )}

        <button
          type="button"
          onClick={handleReset}
          className={[
            'w-full min-h-[44px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition active:scale-[0.98]',
            confirmReset
              ? 'bg-rose-500 text-white border-rose-500'
              : 'bg-rose-50/75 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/30 hover:bg-rose-100/80 dark:hover:bg-rose-500/25',
          ].join(' ')}
        >
          <TrashIcon className="w-4 h-4" />
          <span>{confirmReset ? t('settings.resetConfirm') : t('settings.resetBtn')}</span>
        </button>
        </>
        )}
      </div>
    </BottomSheet>
  );
});
