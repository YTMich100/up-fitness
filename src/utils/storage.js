import {
  DEFAULT_SESSION_TYPES,
  SESSION_ACCENT_MAP,
} from '../constants/workouts.js';
import { MUSCLE_GROUP_MAP } from '../constants/muscles.js';
import { DOTTED_ICON_MAP } from '../constants/dottedIcons.js';
import { getTodayISO } from './dates.js';
import { parseWeight, normalizeUnit, isWeightUnit } from './weight.js';

export const STORAGE_KEYS = {
  sessions: 'up_sessions_v1',
  exercises: 'up_exercises_v1',
  sessionTypes: 'up_session_types_v1',
  activeSession: 'up_active_session_v1',
  fullbody: 'up_fullbody_v1',
  prefs: 'up_prefs_v1',
  eHintDismissed: 'up_ehint_dismissed_v1',
  hasSetLiveSessionMode: 'hasSetLiveSessionMode',
};

export function createId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizePrefs(rawPrefs = {}) {
  const p = rawPrefs && typeof rawPrefs === 'object' ? rawPrefs : {};
  return {
    deltaMode: p.deltaMode === 'last' ? 'last' : 'start',
    displayName: typeof p.displayName === 'string' ? p.displayName.trim().slice(0, 40) : '',
    showHomeInsight: p.showHomeInsight !== false,
    theme: p.theme === 'dark' || p.theme === 'system' ? p.theme : 'light',
    defaultUnit: p.defaultUnit === 'Lbs' ? 'Lbs' : 'Kg',
    language: p.language === 'da' ? 'da' : 'en',
    hapticsEnabled: p.hapticsEnabled !== false,
    keepScreenAwake: p.keepScreenAwake !== false,
    backupReminderEnabled: p.backupReminderEnabled !== false,
    sessionsSinceLastBackup: Math.max(0, Math.floor(Number(p.sessionsSinceLastBackup) || 0)),
    liveSessionMode: p.liveSessionMode === 'sets' || p.liveSessionMode === 'none' ? p.liveSessionMode : 'exercise',
  };
}

export function createBackupPayload({
  sessions = [],
  exercises = [],
  sessionTypes = DEFAULT_SESSION_TYPES,
  fullbodyChecklist = {},
  prefs = {},
  deltaMode = 'start',
  displayName = '',
  showHomeInsight = true,
}) {
  return {
    app: 'UP!',
    version: 2,
    exportedAt: new Date().toISOString(),
    data: {
      sessions,
      exercises,
      sessionTypes,
      fullbodyChecklist,
      prefs: sanitizePrefs({ deltaMode, displayName, showHomeInsight, ...prefs }),
    },
  };
}

export function downloadBackupJson(payload) {
  const fileName = `up-backup-${getTodayISO()}.json`;
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return fileName;
}

function sanitizeTarget(target) {
  if (!target || typeof target !== 'object') return null;
  const label = typeof target.label === 'string' ? target.label.trim() : '';
  if (!label) return null;
  const count = Math.min(32, Math.max(1, Math.floor(Number(target.target) || 1)));
  const result = {
    id: typeof target.id === 'string' && target.id ? target.id : createId('tgt'),
    label: label.slice(0, 40),
    target: count,
  };
  const m = Math.floor(Number(target.machines) || 0);
  const spm = Math.floor(Number(target.setsPerMachine) || 0);
  if (m >= 2 && m <= 4 && spm >= 1) {
    result.machines = m;
    result.setsPerMachine = Math.min(8, spm);
    result.target = result.machines * result.setsPerMachine;
  }
  return result;
}

function sanitizeSessionType(item) {
  if (!item || typeof item !== 'object') return null;
  const id = typeof item.id === 'string' ? item.id.trim() : '';
  const nameRaw = typeof item.name === 'string' ? item.name.trim() : '';
  const labelRaw = typeof item.label === 'string' ? item.label.trim() : '';
  const name = nameRaw || labelRaw;
  if (!id || !name) return null;
  const icon = DOTTED_ICON_MAP[item.icon] ? item.icon : 'bolt';
  const color = SESSION_ACCENT_MAP[item.color] ? item.color : 'cyan';
  const targets = Array.isArray(item.targets)
    ? item.targets.map(sanitizeTarget).filter(Boolean)
    : [];
  return {
    id: id.slice(0, 48),
    name: name.slice(0, 28),
    label: name.slice(0, 28),
    subtitle: typeof item.subtitle === 'string' ? item.subtitle.trim().slice(0, 48) : '',
    icon,
    color,
    isDefault: Boolean(item.isDefault),
    targets,
  };
}

function sanitizeSession(item) {
  if (!item || typeof item !== 'object') return null;
  const type = typeof item.type === 'string' && item.type.trim() ? item.type.trim() : null;
  if (!type) return null;
  const date =
    typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
      ? item.date
      : getTodayISO();
  const out = {
    id: typeof item.id === 'string' && item.id ? item.id : createId('ses'),
    type: type.slice(0, 48),
    date,
    note: typeof item.note === 'string' ? item.note.slice(0, 240) : '',
    createdAt: Number.isFinite(Number(item.createdAt)) ? Number(item.createdAt) : Date.now(),
  };
  const dur = Math.floor(Number(item.durationSec) || 0);
  if (dur > 0) out.durationSec = dur;
  if (item.completedSets && typeof item.completedSets === 'object' && !Array.isArray(item.completedSets)) {
    const sets = {};
    for (const [k, v] of Object.entries(item.completedSets)) {
      const n = Math.max(0, Math.floor(Number(v) || 0));
      if (k && n > 0) sets[k] = n;
    }
    if (Object.keys(sets).length > 0) out.completedSets = sets;
  }
  return out;
}

function sanitizeHistoryEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const parsed = parseWeight(entry.raw);
  if (!parsed.valid) return null;
  const date =
    typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
      ? entry.date
      : getTodayISO();
  return {
    id: typeof entry.id === 'string' && entry.id ? entry.id : createId('wt'),
    raw: parsed.normalized,
    numeric: parsed.numeric,
    date,
    loggedAt: Number.isFinite(Number(entry.loggedAt)) ? Number(entry.loggedAt) : Date.now(),
  };
}

function sanitizeExercise(item) {
  if (!item || typeof item !== 'object') return null;
  const name = typeof item.name === 'string' ? item.name.trim() : '';
  if (!name) return null;
  const muscleGroup = MUSCLE_GROUP_MAP[item.muscleGroup] ? item.muscleGroup : 'Chest';
  const icon = DOTTED_ICON_MAP[item.icon] ? item.icon : 'dumbbell';
  const unit = normalizeUnit(item.unit, 'Kg');
  const perSide = isWeightUnit(unit) ? Boolean(item.perSide) : false;
  const splitIds = Array.isArray(item.splitIds)
    ? item.splitIds.filter((s) => typeof s === 'string' && s.trim()).slice(0, 12)
    : [];
  const rawHistory = Array.isArray(item.history) ? item.history : [];
  const history = rawHistory.map(sanitizeHistoryEntry).filter(Boolean);
  if (history.length === 0) return null;

  return {
    id: typeof item.id === 'string' && item.id ? item.id : createId('ex'),
    name: name.slice(0, 80),
    muscleGroup,
    icon,
    unit,
    perSide,
    splitIds,
    history,
    createdAt: Number.isFinite(Number(item.createdAt)) ? Number(item.createdAt) : Date.now(),
  };
}

export const BACKUP_CODE_PREFIX = 'UP1-';

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64url) {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeBackupCode(payload) {
  const data = payload?.data || payload || {};
  const p = sanitizePrefs(data.prefs);
  const compact = {
    v: 2,
    s: Array.isArray(data.sessions) ? data.sessions : [],
    e: Array.isArray(data.exercises) ? data.exercises : [],
    t: Array.isArray(data.sessionTypes) ? data.sessionTypes : DEFAULT_SESSION_TYPES,
    f:
      data.fullbodyChecklist && Object.keys(data.fullbodyChecklist).length > 0
        ? data.fullbodyChecklist
        : undefined,
    d: p.deltaMode === 'last' ? 'last' : 'start',
    n: p.displayName || undefined,
    g: p.showHomeInsight === false ? 0 : undefined,
    th: p.theme !== 'light' ? p.theme : undefined,
    du: p.defaultUnit === 'Lbs' ? 'Lbs' : undefined,
    lg: p.language === 'da' ? 'da' : undefined,
    hp: p.hapticsEnabled === false ? 0 : undefined,
    wl: p.keepScreenAwake === false ? 0 : undefined,
    br: p.backupReminderEnabled === false ? 0 : undefined,
    sb: p.sessionsSinceLastBackup > 0 ? p.sessionsSinceLastBackup : undefined,
    lm: p.liveSessionMode !== 'exercise' ? p.liveSessionMode : undefined,
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return `${BACKUP_CODE_PREFIX}${bytesToBase64Url(bytes)}`;
}

export function decodeBackupCode(rawInput) {
  const trimmed = String(rawInput ?? '').replace(/\s+/g, '');
  if (!trimmed) return null;
  const upper = trimmed.slice(0, 4).toUpperCase();
  if (upper !== 'UP1-' && upper !== 'NH1-') return null;
  const body = trimmed.slice(4);
  if (!body) throw new Error('Empty backup code.');
  const bytes = base64UrlToBytes(body);
  const json = new TextDecoder().decode(bytes);
  const compact = JSON.parse(json);
  if (compact && typeof compact === 'object' && Array.isArray(compact.s) && Array.isArray(compact.e)) {
    return {
      sessions: compact.s,
      exercises: compact.e,
      sessionTypes: compact.t,
      fullbodyChecklist: compact.f || {},
      prefs: sanitizePrefs({
        deltaMode: compact.d,
        displayName: compact.n,
        showHomeInsight: compact.g !== 0,
        theme: compact.th,
        defaultUnit: compact.du,
        language: compact.lg,
        hapticsEnabled: compact.hp !== 0,
        keepScreenAwake: compact.wl !== 0,
        backupReminderEnabled: compact.br !== 0,
        sessionsSinceLastBackup: compact.sb,
        liveSessionMode: compact.lm,
      }),
    };
  }
  return compact;
}

export function parseAndValidateBackup(rawText) {
  let parsed;
  try {
    const trimmed = String(rawText ?? '').trim();
    if (!trimmed) {
      return { ok: false, error: 'Select a valid .json backup file to restore.' };
    }
    const decoded = decodeBackupCode(trimmed);
    parsed = decoded !== null ? decoded : JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Invalid backup file. Please choose an exported UP! .json file.' };
  }

  const root = parsed && typeof parsed === 'object' && parsed.data ? parsed.data : parsed;
  if (!root || typeof root !== 'object') {
    return { ok: false, error: 'Backup file is empty or unrecognized.' };
  }

  if (!Array.isArray(root.sessions) || !Array.isArray(root.exercises)) {
    return {
      ok: false,
      error: 'Backup file is missing workouts or lifts.',
    };
  }

  const sessions = root.sessions.map(sanitizeSession).filter(Boolean);
  const exercises = root.exercises.map(sanitizeExercise).filter(Boolean);

  let sessionTypes = DEFAULT_SESSION_TYPES;
  if (Array.isArray(root.sessionTypes) && root.sessionTypes.length > 0) {
    const cleaned = root.sessionTypes.map(sanitizeSessionType).filter(Boolean);
    if (cleaned.length > 0) sessionTypes = cleaned;
  }

  const fullbodyChecklist = {};
  if (root.fullbodyChecklist && typeof root.fullbodyChecklist === 'object') {
    for (const [key, value] of Object.entries(root.fullbodyChecklist)) {
      const count = Math.max(0, Math.floor(Number(value) || 0));
      if (count > 0) fullbodyChecklist[key] = count;
    }
  }

  const prefs = sanitizePrefs(root.prefs);

  return {
    ok: true,
    data: {
      sessions,
      exercises,
      sessionTypes,
      fullbodyChecklist,
      prefs,
      ...prefs,
    },
  };
}
