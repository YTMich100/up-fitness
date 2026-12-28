import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useFitnessData } from './hooks/useFitnessData.js';
import { STORAGE_KEYS } from './utils/storage.js';
import { useTheme } from './hooks/useTheme.js';
import { useWakeLock } from './hooks/useWakeLock.js';
import { usePwaInstall } from './hooks/usePwaInstall.js';
import { useRoute } from './hooks/useRoute.js';
import { I18nProvider } from './hooks/useI18n.jsx';
import { LandingView } from './views/LandingView.jsx';
import { PrivacyView } from './views/PrivacyView.jsx';
import { resolveSessionType } from './constants/workouts.js';
import { BottomNav } from './components/BottomNav.jsx';
import { BackgroundCanvas } from './components/BackgroundCanvas.jsx';
import { SessionModal } from './components/SessionModal.jsx';
import { SessionPreviewSheet } from './components/SessionPreviewSheet.jsx';
import { SessionTypeModal } from './components/SessionTypeModal.jsx';
import { ExerciseFormModal } from './components/ExerciseFormModal.jsx';
import { ExerciseDetailModal } from './components/ExerciseDetailModal.jsx';
import { QuickWeightSheet } from './components/QuickWeightSheet.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';
import { LiveModeOnboardingModal } from './components/LiveModeOnboardingModal.jsx';
import { HomeView } from './views/HomeView.jsx';
import { getLatestEntry } from './utils/weight.js';
import { LiftsView } from './views/LiftsView.jsx';
import { StatsView } from './views/StatsView.jsx';
import { SessionView } from './views/SessionView.jsx';

export function App() {
  const {
    sessions,
    exercises,
    sessionTypes,
    activeSession,
    deltaMode,
    displayName,
    showHomeInsight,
    theme,
    defaultUnit,
    language,
    hapticsEnabled,
    keepScreenAwake,
    backupReminderEnabled,
    sessionsSinceLastBackup,
    liveSessionMode,
    pulseEvent,
    updatePrefs,
    setDeltaMode,
    setDisplayName,
    setShowHomeInsight,
    saveSessionType,
    deleteSessionType,
    addSession,
    updateSession,
    deleteSession,
    startActiveSession,
    toggleActiveSet,
    resetActiveSets,
    updateActiveNote,
    finishActiveSession,
    discardActiveSession,
    addExercise,
    updateExerciseMeta,
    logExerciseWeight,
    updateWeightEntry,
    deleteWeightEntry,
    deleteExercise,
    exportData,
    importData,
    resetAllData,
  } = useFitnessData();

  const [activeTab, setActiveTab] = useState('home');
  const [sessionModalState, setSessionModalState] = useState({
    open: false,
    editingSession: null,
    defaultType: 'push',
  });
  const [splitModalState, setSplitModalState] = useState({
    open: false,
    editingType: null,
  });
  const [addExerciseOpen, setAddExerciseOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState(null);
  const [previewSessionId, setPreviewSessionId] = useState(null);
  const [quickWeightExerciseId, setQuickWeightExerciseId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const pwaInstall = usePwaInstall();
  const { route, navigateToApp, navigateToPrivacy, navigateBackFromPrivacy } = useRoute();

  // First-load Live Session Style picker (strictly on /app, never on / or /privacy)
  useEffect(() => {
    if (route !== 'app' || typeof window === 'undefined') return undefined;
    let timer = null;
    try {
      if (window.localStorage.getItem(STORAGE_KEYS.hasSetLiveSessionMode) !== 'true') {
        timer = setTimeout(() => setOnboardingOpen(true), 120);
      }
    } catch {
      // Ignore storage access restrictions
    }
    return () => { if (timer) clearTimeout(timer); };
  }, [route]);

  const handleConfirmLiveMode = useCallback((mode) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.hasSetLiveSessionMode, 'true');
    } catch {
      // Ignore storage access restrictions
    }
    updatePrefs({ liveSessionMode: mode });
    setOnboardingOpen(false);
  }, [updatePrefs]);

  // Handle home-screen shortcut launch parameters (?tab=lifts|stats, ?action=log)
  useEffect(() => {
    if (route !== 'app' || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    const actionParam = params.get('action');
    if (!tabParam && !actionParam && !params.has('source')) return;

    if (tabParam === 'lifts' || tabParam === 'stats' || tabParam === 'home') {
      setActiveTab(tabParam);
    }
    if (actionParam === 'log') {
      setSessionModalState({
        open: true,
        editingSession: null,
        defaultType: sessionTypes[0]?.id || 'push',
      });
    }
    window.history.replaceState({}, '', '/app');
  }, [route]);

  const selectedExercise = useMemo(
    () => exercises.find((ex) => ex.id === selectedExerciseId) || null,
    [exercises, selectedExerciseId]
  );

  const previewSession = useMemo(
    () => sessions.find((s) => s.id === previewSessionId) || null,
    [sessions, previewSessionId]
  );

  const quickWeightExercise = useMemo(
    () => exercises.find((ex) => ex.id === quickWeightExerciseId) || null,
    [exercises, quickWeightExerciseId]
  );

  const activeSessionMeta = useMemo(
    () =>
      activeSession
        ? resolveSessionType(activeSession.typeId, sessionTypes)
        : null,
    [activeSession, sessionTypes]
  );

  const openNewSession = (defaultType = 'push') => {
    const safeType =
      typeof defaultType === 'string' && defaultType
        ? defaultType
        : sessionTypes[0]?.id || 'push';
    setSessionModalState({
      open: true,
      editingSession: null,
      defaultType: safeType,
    });
  };

  const openEditSession = (session) => {
    setSessionModalState({
      open: true,
      editingSession: session,
      defaultType: session.type,
    });
  };

  const handleSaveSession = ({ id, type, date, note }) => {
    if (id) {
      updateSession(id, { type, date, note });
    } else {
      addSession({ type, date, note });
    }
  };

  const handleStartSession = (typeId) => {
    startActiveSession(typeId);
    setActiveTab('session');
  };

  const handleFinishSession = ({ note }) => {
    finishActiveSession({ note });
    setActiveTab('home');
  };

  const handleDiscardSession = () => {
    discardActiveSession();
    setActiveTab('home');
  };

  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  const openNewSplit = useCallback(() => {
    setSessionModalState((prev) => ({ ...prev, open: false }));
    setSettingsOpen(false);
    setSplitModalState({ open: true, editingType: null });
  }, []);

  const openEditSplit = useCallback((splitType) => {
    setSessionModalState((prev) => ({ ...prev, open: false }));
    setSettingsOpen(false);
    setSplitModalState({ open: true, editingType: splitType });
  }, []);

  const openAddExercise = () => {
    setEditingExercise(null);
    setAddExerciseOpen(true);
  };

  const openEditExercise = (exercise) => {
    setSelectedExerciseId(null);
    setEditingExercise(exercise);
    setAddExerciseOpen(true);
  };

  const handleUpdateExercise = (exercise, patch) => {
    const latest = getLatestEntry(exercise.history);
    if (latest && patch.weightRaw !== undefined && patch.weightRaw !== latest.raw) {
      const res = updateWeightEntry(exercise.id, latest.id, {
        weightRaw: patch.weightRaw,
        date: latest.date,
      });
      if (!res?.ok) return res;
    }
    updateExerciseMeta(exercise.id, {
      name: patch.name,
      muscleGroup: patch.muscleGroup,
      icon: patch.icon,
      splitIds: patch.splitIds,
      unit: patch.unit,
      perSide: patch.perSide,
    });
    return { ok: true };
  };

  const effectiveTab = activeTab === 'session' && !activeSession ? 'home' : activeTab;
  const isDark = useTheme(theme);
  useWakeLock(route === 'app' && Boolean(activeSession) && keepScreenAwake);
  const showBackupReminder = backupReminderEnabled && sessionsSinceLastBackup >= 10;

  const handleChangeTab = (nextTab) => {
    setActiveTab(nextTab);
    if (nextTab !== effectiveTab && typeof window !== 'undefined' && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  return (
    <I18nProvider language={language}>
    <div className="relative isolate min-h-[100dvh] w-full flex justify-center bg-[#F6FAFF] dark:bg-[#0B0D10] overflow-x-clip">
      <BackgroundCanvas activeView={route === 'app' ? effectiveTab : 'home'} isDark={isDark} />

      {route === 'landing' ? (
        <LandingView
          pwaInstall={pwaInstall}
          onOpenApp={navigateToApp}
          onOpenPrivacy={navigateToPrivacy}
        />
      ) : route === 'privacy' ? (
        <PrivacyView onBack={navigateBackFromPrivacy} onOpenApp={navigateToApp} />
      ) : (
        <>
          {/* Crisp cyan toast pill */}
      {pulseEvent && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-0 z-50 flex justify-center pointer-events-none px-4"
          style={{ top: 'max(14px, var(--safe-top))' }}
        >
          <div
            className={[
              'animate-toast-pop inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold shadow-md',
              pulseEvent.kind === 'pr' || effectiveTab === 'lifts'
                ? 'rose-cta'
                : 'cyan-cta',
            ].join(' ')}
          >
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="tabular-nums">
              {pulseEvent.message}
            </span>
          </div>
        </div>
      )}

      {/* Centered mobile-first shell (natural flow for smooth SessionView scroll) */}
      <main
        className="relative z-10 w-full max-w-[440px] px-4"
        style={{
          paddingTop:
            effectiveTab === 'session' && activeSession
              ? '0px'
              : 'max(16px, var(--safe-top))',
        }}
      >
        <div key={effectiveTab} className="animate-tab-in">
          {effectiveTab === 'home' && (
            <HomeView
              sessions={sessions}
              sessionTypes={sessionTypes}
              pulseSession={pulseEvent?.kind === 'session'}
              displayName={displayName}
              showHomeInsight={showHomeInsight}
              showBackupReminder={showBackupReminder}
              sessionsSinceLastBackup={sessionsSinceLastBackup}
              onQuickCopyBackup={exportData}
              onOpenLogSession={openNewSession}
              onEditSession={(session) => setPreviewSessionId(session.id)}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}

          {effectiveTab === 'session' && activeSession && (
            <SessionView
              activeSession={activeSession}
              sessionTypes={sessionTypes}
              exercises={exercises}
              deltaMode={deltaMode}
              liveSessionMode={liveSessionMode}
              onBack={() => handleChangeTab('home')}
              onToggleSet={toggleActiveSet}
              onResetSets={resetActiveSets}
              onUpdateNote={updateActiveNote}
              onFinish={handleFinishSession}
              onDiscard={handleDiscardSession}
              onEditSplit={openEditSplit}
              onQuickLogLift={(ex) => setQuickWeightExerciseId(ex.id)}
            />
          )}

          {effectiveTab === 'lifts' && (
            <LiftsView
              exercises={exercises}
              sessionTypes={sessionTypes}
              deltaMode={deltaMode}
              onOpenAddExercise={openAddExercise}
              onSelectExercise={(id) => setSelectedExerciseId(id)}
            />
          )}

          {effectiveTab === 'stats' && (
            <StatsView
              sessions={sessions}
              exercises={exercises}
              sessionTypes={sessionTypes}
              deltaMode={deltaMode}
              defaultUnit={defaultUnit}
              showBackupReminder={showBackupReminder}
              onOpenSettings={() => setSettingsOpen(true)}
              onSelectExercise={(id) => setSelectedExerciseId(id)}
            />
          )}
        </div>
      </main>

      <BottomNav
        activeTab={effectiveTab}
        onChangeTab={handleChangeTab}
        activeSessionType={activeSessionMeta}
      />

      <SessionModal
        open={sessionModalState.open}
        sessionTypes={sessionTypes}
        editingSession={sessionModalState.editingSession}
        defaultType={sessionModalState.defaultType}
        onClose={() => setSessionModalState((prev) => ({ ...prev, open: false }))}
        onSave={handleSaveSession}
        onStartSession={handleStartSession}
        onDelete={deleteSession}
        onOpenNewSplit={openNewSplit}
        onEditSplit={openEditSplit}
      />

      <SessionPreviewSheet
        open={Boolean(previewSession)}
        session={previewSession}
        sessionTypes={sessionTypes}
        exercises={exercises}
        deltaMode={deltaMode}
        onClose={() => setPreviewSessionId(null)}
        onEdit={(session) => {
          setPreviewSessionId(null);
          openEditSession(session);
        }}
      />

      <SessionTypeModal
        open={splitModalState.open}
        editingType={splitModalState.editingType}
        exercises={exercises}
        onClose={() => setSplitModalState((prev) => ({ ...prev, open: false }))}
        onSave={saveSessionType}
        onDelete={deleteSessionType}
      />

      <QuickWeightSheet
        open={Boolean(quickWeightExercise)}
        exercise={quickWeightExercise}
        onClose={() => setQuickWeightExerciseId(null)}
        onLogWeight={logExerciseWeight}
      />

      <ExerciseFormModal
        open={addExerciseOpen}
        sessionTypes={sessionTypes}
        exercises={exercises}
        editingExercise={editingExercise}
        defaultUnit={defaultUnit}
        onClose={() => {
          setAddExerciseOpen(false);
          setEditingExercise(null);
        }}
        onCreate={addExercise}
        onUpdate={handleUpdateExercise}
      />

      <ExerciseDetailModal
        open={Boolean(selectedExercise)}
        exercise={selectedExercise}
        deltaMode={deltaMode}
        onChangeDeltaMode={setDeltaMode}
        onClose={() => setSelectedExerciseId(null)}
        onOpenEditExercise={openEditExercise}
        onLogWeight={logExerciseWeight}
        onUpdateEntry={updateWeightEntry}
        onDeleteEntry={deleteWeightEntry}
        onDeleteExercise={deleteExercise}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={closeSettings}
        deltaMode={deltaMode}
        onChangeDeltaMode={setDeltaMode}
        displayName={displayName}
        onChangeDisplayName={setDisplayName}
        showHomeInsight={showHomeInsight}
        onChangeShowHomeInsight={setShowHomeInsight}
        theme={theme}
        defaultUnit={defaultUnit}
        liveSessionMode={liveSessionMode}
        language={language}
        hapticsEnabled={hapticsEnabled}
        keepScreenAwake={keepScreenAwake}
        backupReminderEnabled={backupReminderEnabled}
        sessionsSinceLastBackup={sessionsSinceLastBackup}
        onUpdatePrefs={updatePrefs}
        sessionTypes={sessionTypes}
        onOpenNewSplit={openNewSplit}
        onEditSplit={openEditSplit}
        onExport={exportData}
        onImport={importData}
        onResetAll={resetAllData}
        onOpenPrivacy={navigateToPrivacy}
        pwaInstall={pwaInstall}
      />
      <LiveModeOnboardingModal
        open={onboardingOpen}
        initialMode={liveSessionMode}
        language={language}
        theme={theme}
        isDark={isDark}
        onUpdatePrefs={updatePrefs}
        onConfirm={handleConfirmLiveMode}
      />
        </>
      )}
    </div>
    </I18nProvider>
  );
}

export default App;
