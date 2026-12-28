import { useState, useCallback, useRef, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage.js';
import {
  STORAGE_KEYS,
  createId,
  createBackupPayload,
  downloadBackupJson,
  parseAndValidateBackup,
} from '../utils/storage.js';
import { getTodayISO } from '../utils/dates.js';
import { parseWeight, getMaxHistoricalNumeric, normalizeUnit, isWeightUnit } from '../utils/weight.js';
import { HAPTIC, setHapticsEnabled, triggerHaptic } from '../utils/haptics.js';
import { DOTTED_ICON_MAP } from '../constants/dottedIcons.js';
import { translate } from '../constants/translations.js';
import {
  DEFAULT_SESSION_TYPES,
  resolveSessionType,
  migrateDefaultSessionTypes,
  findLinkedExercise,
} from '../constants/workouts.js';

const MIGRATION_KEY = 'up_defaults_migrated_v2';

const DEFAULT_PREFS = {
  deltaMode: 'start',
  displayName: '',
  showHomeInsight: true,
  theme: 'light',
  defaultUnit: 'Kg',
  language: 'en',
  hapticsEnabled: true,
  keepScreenAwake: true,
  backupReminderEnabled: true,
  sessionsSinceLastBackup: 0,
  liveSessionMode: 'exercise',
};

export function useFitnessData() {
  const [sessions, setSessions] = useLocalStorage(STORAGE_KEYS.sessions, []);
  const [exercises, setExercises] = useLocalStorage(STORAGE_KEYS.exercises, []);
  const [sessionTypes, setSessionTypes] = useLocalStorage(STORAGE_KEYS.sessionTypes, DEFAULT_SESSION_TYPES);
  const [activeSession, setActiveSession] = useLocalStorage(STORAGE_KEYS.activeSession, null);
  const [fullbodyChecklist, setFullbodyChecklist] = useLocalStorage(STORAGE_KEYS.fullbody, {});
  const [rawPrefs, setPrefs] = useLocalStorage(STORAGE_KEYS.prefs, DEFAULT_PREFS);
  const [pulseEvent, setPulseEvent] = useState(null);
  const timerRef = useRef(null);

  const prefs = { ...DEFAULT_PREFS, ...(rawPrefs || {}) };
  const deltaMode = prefs.deltaMode === 'last' ? 'last' : 'start';
  const displayName = typeof prefs.displayName === 'string' ? prefs.displayName : '';
  const showHomeInsight = prefs.showHomeInsight !== false;
  const theme = prefs.theme === 'dark' || prefs.theme === 'system' ? prefs.theme : 'light';
  const defaultUnit = prefs.defaultUnit === 'Lbs' ? 'Lbs' : 'Kg';
  const language = prefs.language === 'da' ? 'da' : 'en';
  const hapticsEnabled = prefs.hapticsEnabled !== false;
  const keepScreenAwake = prefs.keepScreenAwake !== false;
  const backupReminderEnabled = prefs.backupReminderEnabled !== false;
  const sessionsSinceLastBackup = Math.max(0, Math.floor(Number(prefs.sessionsSinceLastBackup) || 0));
  const liveSessionMode = prefs.liveSessionMode === 'sets' || prefs.liveSessionMode === 'none' ? prefs.liveSessionMode : 'exercise';

  useEffect(() => {
    setHapticsEnabled(hapticsEnabled);
  }, [hapticsEnabled]);

  const triggerPulse = useCallback((kind, message) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setPulseEvent({ id: Date.now(), kind, message });
    timerRef.current = setTimeout(() => setPulseEvent(null), 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // One-time safe migration to 3x2 default machine targets
  useEffect(() => {
    try {
      if (window.localStorage.getItem(MIGRATION_KEY)) return;
      setSessionTypes((prev) => {
        const { changed, nextTypes } = migrateDefaultSessionTypes(prev);
        return changed ? nextTypes : prev;
      });
      window.localStorage.setItem(MIGRATION_KEY, '1');
    } catch {
      // Ignore storage read/write restrictions
    }
  }, [setSessionTypes]);

  const updatePrefs = useCallback(
    (patch) => setPrefs((prev) => ({ ...DEFAULT_PREFS, ...(prev || {}), ...patch })),
    [setPrefs]
  );

  const setDeltaMode = useCallback((mode) => updatePrefs({ deltaMode: mode === 'last' ? 'last' : 'start' }), [updatePrefs]);
  const setDisplayName = useCallback((name) => updatePrefs({ displayName: String(name ?? '').slice(0, 40) }), [updatePrefs]);
  const setShowHomeInsight = useCallback((value) => updatePrefs({ showHomeInsight: Boolean(value) }), [updatePrefs]);

  // --- Session Types (Default + Custom Splits) ---
  const saveSessionType = useCallback(
    ({ id, name, label, subtitle = '', icon = 'bolt', color = 'cyan', targets = [] }) => {
      const cleanName = String(name || label || '').trim();
      if (!cleanName) return { ok: false, error: translate(language, 'split.errName') };

      const cleanTargets = targets
        .map((t) => {
          const isLinked = Boolean(findLinkedExercise(t.label, exercises));
          const machines = isLinked ? 1 : Math.min(4, Math.max(1, Math.floor(Number(t.machines) || 1)));
          const setsPerMachine =
            machines >= 2
              ? Math.min(8, Math.max(1, Math.floor(Number(t.setsPerMachine) || 3)))
              : Math.min(12, Math.max(1, Math.floor((isLinked ? Number(t.setsPerMachine) : 0) || Number(t.target) || 1)));
          const out = {
            id: t.id || createId('tgt'),
            label: String(t.label || '').trim(),
            target: machines >= 2 ? machines * setsPerMachine : setsPerMachine,
          };
          if (machines >= 2) {
            out.machines = machines;
            out.setsPerMachine = setsPerMachine;
          }
          return out;
        })
        .filter((t) => t.label.length > 0);

      const isExisting = Boolean(id && sessionTypes.some((item) => item.id === id));
      const savedId = isExisting ? id : id || createId('split');

      setSessionTypes((prev) => {
        const list = Array.isArray(prev) && prev.length > 0 ? prev : DEFAULT_SESSION_TYPES;
        if (list.some((item) => item.id === savedId)) {
          return list.map((item) =>
            item.id === savedId
              ? {
                  ...item,
                  name: cleanName.slice(0, 28),
                  label: cleanName.slice(0, 28),
                  subtitle: String(subtitle || '').trim().slice(0, 48),
                  icon,
                  color,
                  targets: cleanTargets,
                }
              : item
          );
        }
        return [
          ...list,
          {
            id: savedId,
            name: cleanName.slice(0, 28),
            label: cleanName.slice(0, 28),
            subtitle: String(subtitle || '').trim().slice(0, 48),
            icon,
            color,
            isDefault: false,
            targets: cleanTargets,
          },
        ];
      });

      triggerPulse('session', translate(language, 'toast.saved', { name: cleanName }));
      return { ok: true, id: savedId };
    },
    [exercises, language, sessionTypes, setSessionTypes, triggerPulse]
  );

  const deleteSessionType = useCallback(
    (id) => {
      triggerHaptic(HAPTIC.destructive);
      setSessionTypes((prev) => {
        const list = Array.isArray(prev) ? prev : DEFAULT_SESSION_TYPES;
        return list.filter((item) => item.id !== id || item.isDefault);
      });
      setActiveSession((prev) => (prev?.typeId === id ? null : prev));
    },
    [setSessionTypes, setActiveSession]
  );

  // --- Sessions CRUD ---
  const addSession = useCallback(
    ({ type, date, note = '', durationSec, completedSets, silentHaptic = false }) => {
      const meta = resolveSessionType(type, sessionTypes);
      const entry = {
        id: createId('ses'),
        type: meta.id,
        date: date || getTodayISO(),
        note: String(note || '').trim(),
        createdAt: Date.now(),
      };
      if (Number.isFinite(durationSec) && durationSec > 0) entry.durationSec = Math.floor(durationSec);
      if (completedSets && typeof completedSets === 'object' && Object.keys(completedSets).length > 0) entry.completedSets = completedSets;
      setSessions((prev) => [...prev, entry]);
      setPrefs((prev) => {
        const base = { ...DEFAULT_PREFS, ...(prev || {}) };
        return { ...base, sessionsSinceLastBackup: Math.max(0, Math.floor(Number(base.sessionsSinceLastBackup) || 0)) + 1 };
      });
      if (!silentHaptic) triggerHaptic(HAPTIC.save);
      triggerPulse('session', translate(language, 'toast.logged', { name: meta.label }));
      return entry;
    },
    [language, sessionTypes, setSessions, setPrefs, triggerPulse]
  );

  const updateSession = useCallback(
    (id, { type, date, note = '' }) => {
      setSessions((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                type: type || item.type,
                date: date || item.date,
                note: String(note || '').trim(),
              }
            : item
        )
      );
    },
    [setSessions]
  );

  const deleteSession = useCallback(
    (id) => {
      triggerHaptic(HAPTIC.destructive);
      setSessions((prev) => prev.filter((item) => item.id !== id));
    },
    [setSessions]
  );

  // --- Active Live Session ---
  const startActiveSession = useCallback(
    (typeId) => {
      const meta = resolveSessionType(typeId, sessionTypes);
      const next = {
        typeId: meta.id,
        startedAt: Date.now(),
        completedSets: {},
        note: '',
      };
      setActiveSession(next);
      triggerPulse('session', translate(language, 'toast.started', { name: meta.label }));
      return next;
    },
    [language, sessionTypes, setActiveSession, triggerPulse]
  );

  const toggleActiveSet = useCallback(
    (targetId, setIndex, exactCount) => {
      triggerHaptic(HAPTIC.tick);
      setActiveSession((prev) => {
        if (!prev) return prev;
        const current = Number(prev.completedSets?.[targetId]) || 0;
        const nextCount = typeof exactCount === 'number' ? exactCount : (setIndex + 1 === current ? setIndex : setIndex + 1);
        return {
          ...prev,
          completedSets: { ...prev.completedSets, [targetId]: nextCount },
        };
      });
    },
    [setActiveSession]
  );

  const resetActiveSets = useCallback(() => {
    setActiveSession((prev) => (prev ? { ...prev, completedSets: {} } : prev));
  }, [setActiveSession]);

  const updateActiveNote = useCallback(
    (note) => {
      setActiveSession((prev) => (prev ? { ...prev, note } : prev));
    },
    [setActiveSession]
  );

  const finishActiveSession = useCallback(
    ({ date, note } = {}) => {
      if (!activeSession) return null;
      const durationSec = Math.max(1, Math.floor((Date.now() - (Number(activeSession.startedAt) || Date.now())) / 1000));
      const entry = addSession({
        type: activeSession.typeId,
        date: date || getTodayISO(),
        note: note !== undefined ? note : activeSession.note,
        durationSec,
        completedSets: activeSession.completedSets,
        silentHaptic: true,
      });
      triggerHaptic(HAPTIC.success);
      setActiveSession(null);
      return entry;
    },
    [activeSession, addSession, setActiveSession]
  );

  const discardActiveSession = useCallback(() => {
    triggerHaptic(HAPTIC.destructive);
    setActiveSession(null);
  }, [setActiveSession]);

  // --- Exercises CRUD ---
  const addExercise = useCallback(
    ({ name, muscleGroup, icon = 'dumbbell', weightRaw, unit = 'Kg', perSide = false, splitIds = [], date }) => {
      const parsed = parseWeight(weightRaw);
      if (!parsed.valid) return { ok: false, error: translate(language, 'exercise.errWeight') };
      const trimmedName = String(name || '').trim();
      if (!trimmedName) return { ok: false, error: translate(language, 'exercise.errName') };

      const normUnit = normalizeUnit(unit, 'Kg');
      const now = Date.now();
      const newExercise = {
        id: createId('ex'),
        name: trimmedName,
        muscleGroup,
        icon: DOTTED_ICON_MAP[icon] ? icon : 'dumbbell',
        unit: normUnit,
        perSide: isWeightUnit(normUnit) ? Boolean(perSide) : false,
        splitIds: Array.isArray(splitIds) ? splitIds : [],
        createdAt: now,
        history: [{ id: createId('wt'), raw: parsed.normalized, numeric: parsed.numeric, date: date || getTodayISO(), loggedAt: now }],
      };

      setExercises((prev) => [...prev, newExercise]);
      triggerHaptic(HAPTIC.save);
      triggerPulse('pr', translate(language, 'toast.added', { name: trimmedName }));
      return { ok: true, exercise: newExercise };
    },
    [language, setExercises, triggerPulse]
  );

  const updateExerciseMeta = useCallback(
    (id, patch) => {
      setExercises((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextUnit = patch.unit !== undefined ? normalizeUnit(patch.unit, 'Kg') : item.unit;
          return {
            ...item,
            name: patch.name !== undefined ? String(patch.name).trim() || item.name : item.name,
            muscleGroup: patch.muscleGroup !== undefined ? patch.muscleGroup : item.muscleGroup,
            icon: patch.icon !== undefined ? (DOTTED_ICON_MAP[patch.icon] ? patch.icon : 'dumbbell') : item.icon || 'dumbbell',
            unit: nextUnit,
            perSide: isWeightUnit(nextUnit) ? (patch.perSide !== undefined ? Boolean(patch.perSide) : item.perSide) : false,
            splitIds: patch.splitIds !== undefined ? patch.splitIds : item.splitIds || [],
          };
        })
      );
    },
    [setExercises]
  );

  const logExerciseWeight = useCallback(
    (exerciseId, { weightRaw, date }) => {
      const parsed = parseWeight(weightRaw);
      if (!parsed.valid) {
        return { ok: false, error: translate(language, 'exercise.errWeight') };
      }

      let isNewPR = false;
      let exerciseName = '';
      let unitLabel = 'kg';

      setExercises((prev) =>
        prev.map((item) => {
          if (item.id !== exerciseId) return item;
          exerciseName = item.name;
          unitLabel = item.unit.toLowerCase();
          const prevMax = getMaxHistoricalNumeric(item.history);
          if (parsed.numeric > prevMax) isNewPR = true;
          return {
            ...item,
            history: [
              ...item.history,
              {
                id: createId('wt'),
                raw: parsed.normalized,
                numeric: parsed.numeric,
                date: date || getTodayISO(),
                loggedAt: Date.now(),
              },
            ],
          };
        })
      );

      triggerHaptic(isNewPR ? HAPTIC.success : HAPTIC.save);
      triggerPulse(
        isNewPR ? 'pr' : 'session',
        isNewPR
          ? translate(language, 'toast.newPr', { name: exerciseName, weight: parsed.normalized, unit: unitLabel })
          : translate(language, 'toast.logged', { name: exerciseName })
      );
      return { ok: true, isNewPR };
    },
    [language, setExercises, triggerPulse]
  );

  const updateWeightEntry = useCallback(
    (exerciseId, entryId, { weightRaw, date }) => {
      const parsed = parseWeight(weightRaw);
      if (!parsed.valid) return { ok: false, error: 'Enter a valid number or range.' };
      setExercises((prev) =>
        prev.map((item) => {
          if (item.id !== exerciseId) return item;
          return {
            ...item,
            history: item.history.map((entry) =>
              entry.id === entryId
                ? { ...entry, raw: parsed.normalized, numeric: parsed.numeric, date: date || entry.date }
                : entry
            ),
          };
        })
      );
      return { ok: true };
    },
    [setExercises]
  );

  const deleteWeightEntry = useCallback(
    (exerciseId, entryId) => {
      triggerHaptic(HAPTIC.destructive);
      setExercises((prev) =>
        prev.map((item) => {
          if (item.id !== exerciseId || item.history.length <= 1) return item;
          return { ...item, history: item.history.filter((entry) => entry.id !== entryId) };
        })
      );
    },
    [setExercises]
  );

  const deleteExercise = useCallback(
    (exerciseId) => {
      triggerHaptic(HAPTIC.destructive);
      setExercises((prev) => prev.filter((item) => item.id !== exerciseId));
    },
    [setExercises]
  );

  // --- Backup / Restore / Reset ---
  const exportData = useCallback(() => {
    const cleanPrefs = { ...DEFAULT_PREFS, deltaMode, displayName, showHomeInsight, theme, defaultUnit, language, hapticsEnabled, keepScreenAwake, backupReminderEnabled, liveSessionMode, sessionsSinceLastBackup: 0 };
    const payload = createBackupPayload({ sessions, exercises, sessionTypes, fullbodyChecklist, prefs: cleanPrefs });
    const fileName = downloadBackupJson(payload);
    setPrefs((prev) => ({ ...DEFAULT_PREFS, ...(prev || {}), sessionsSinceLastBackup: 0 }));
    triggerHaptic(HAPTIC.save);
    triggerPulse('session', translate(language, 'toast.codeReady'));
    return fileName;
  }, [sessions, exercises, sessionTypes, fullbodyChecklist, deltaMode, displayName, showHomeInsight, theme, defaultUnit, language, hapticsEnabled, keepScreenAwake, backupReminderEnabled, liveSessionMode, setPrefs, triggerPulse]);

  const importData = useCallback(
    (rawCode) => {
      const result = parseAndValidateBackup(rawCode);
      if (!result.ok) return result;
      const d = result.data;
      setSessions(d.sessions);
      setExercises(d.exercises);
      setSessionTypes(d.sessionTypes);
      setFullbodyChecklist(d.fullbodyChecklist);
      setPrefs({ ...DEFAULT_PREFS, ...(d.prefs || {}), sessionsSinceLastBackup: 0 });
      setActiveSession(null);
      triggerHaptic(HAPTIC.success);
      const nextLang = d.prefs?.language === 'da' ? 'da' : 'en';
      triggerPulse('pr', translate(nextLang, 'toast.restored', { sessions: d.sessions.length, lifts: d.exercises.length }));
      return { ok: true, sessionsCount: d.sessions.length, exercisesCount: d.exercises.length };
    },
    [setSessions, setExercises, setSessionTypes, setFullbodyChecklist, setPrefs, setActiveSession, triggerPulse]
  );

  const resetAllData = useCallback(() => {
    triggerHaptic(HAPTIC.destructive);
    setSessions([]);
    setExercises([]);
    setSessionTypes(DEFAULT_SESSION_TYPES);
    setActiveSession(null);
    setFullbodyChecklist({});
    setPrefs(DEFAULT_PREFS);
    triggerPulse('session', translate(language, 'toast.resetDone'));
  }, [language, setSessions, setExercises, setSessionTypes, setActiveSession, setFullbodyChecklist, setPrefs, triggerPulse]);

  return {
    sessions, exercises, sessionTypes, activeSession, pulseEvent,
    deltaMode, displayName, showHomeInsight, theme, defaultUnit, language, hapticsEnabled, keepScreenAwake, backupReminderEnabled, sessionsSinceLastBackup, liveSessionMode,
    updatePrefs, setDeltaMode, setDisplayName, setShowHomeInsight,
    saveSessionType, deleteSessionType,
    addSession, updateSession, deleteSession,
    startActiveSession, toggleActiveSet, resetActiveSets, updateActiveNote, finishActiveSession, discardActiveSession,
    addExercise, updateExerciseMeta, logExerciseWeight, updateWeightEntry, deleteWeightEntry, deleteExercise,
    exportData, importData, resetAllData,
  };
}
