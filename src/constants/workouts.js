import { MUSCLE_GROUP_MAP } from './muscles.js';

export const SESSION_ACCENTS = [
  {
    id: 'cyan',
    label: 'Cyan',
    swatch: 'bg-cyan-500',
    dotColor: '#06B6D4',
    bg: 'bg-cyan-50/80 dark:bg-cyan-500/15',
    chipBg: 'bg-slate-50 dark:bg-white/8',
    border: 'border-cyan-200/80 dark:border-cyan-500/30',
    text: 'text-cyan-700 dark:text-cyan-300',
    glyph: 'text-cyan-600 dark:text-cyan-400',
    bar: 'bg-cyan-500',
    ring: 'ring-cyan-400/50',
    activeBg: 'bg-cyan-600 text-white border-cyan-600',
  },
  {
    id: 'sky',
    label: 'Sky',
    swatch: 'bg-sky-500',
    dotColor: '#0EA5E9',
    bg: 'bg-sky-50/80 dark:bg-sky-500/15',
    chipBg: 'bg-slate-50 dark:bg-white/8',
    border: 'border-sky-200/80 dark:border-sky-500/30',
    text: 'text-sky-700 dark:text-sky-300',
    glyph: 'text-sky-600 dark:text-sky-400',
    bar: 'bg-sky-500',
    ring: 'ring-sky-400/50',
    activeBg: 'bg-sky-600 text-white border-sky-600',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatch: 'bg-emerald-500',
    dotColor: '#10B981',
    bg: 'bg-emerald-50/80 dark:bg-emerald-500/15',
    chipBg: 'bg-slate-50 dark:bg-white/8',
    border: 'border-emerald-200/80 dark:border-emerald-500/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    glyph: 'text-emerald-600 dark:text-emerald-400',
    bar: 'bg-emerald-500',
    ring: 'ring-emerald-400/50',
    activeBg: 'bg-emerald-600 text-white border-emerald-600',
  },
  {
    id: 'indigo',
    label: 'Indigo',
    swatch: 'bg-indigo-500',
    dotColor: '#6366F1',
    bg: 'bg-indigo-50/80 dark:bg-indigo-500/15',
    chipBg: 'bg-slate-50 dark:bg-white/8',
    border: 'border-indigo-200/80 dark:border-indigo-500/30',
    text: 'text-indigo-700 dark:text-indigo-300',
    glyph: 'text-indigo-600 dark:text-indigo-400',
    bar: 'bg-indigo-500',
    ring: 'ring-indigo-400/50',
    activeBg: 'bg-indigo-600 text-white border-indigo-600',
  },
  {
    id: 'violet',
    label: 'Violet',
    swatch: 'bg-violet-500',
    dotColor: '#8B5CF6',
    bg: 'bg-violet-50/80 dark:bg-violet-500/15',
    chipBg: 'bg-slate-50 dark:bg-white/8',
    border: 'border-violet-200/80 dark:border-violet-500/30',
    text: 'text-violet-700 dark:text-violet-300',
    glyph: 'text-violet-600 dark:text-violet-400',
    bar: 'bg-violet-500',
    ring: 'ring-violet-400/50',
    activeBg: 'bg-violet-600 text-white border-violet-600',
  },
  {
    id: 'rose',
    label: 'Rose',
    swatch: 'bg-rose-500',
    dotColor: '#F43F5E',
    bg: 'bg-rose-50/80 dark:bg-rose-500/15',
    chipBg: 'bg-slate-50 dark:bg-white/8',
    border: 'border-rose-200/80 dark:border-rose-500/30',
    text: 'text-rose-700 dark:text-rose-300',
    glyph: 'text-rose-600 dark:text-rose-400',
    bar: 'bg-rose-500',
    ring: 'ring-rose-400/50',
    activeBg: 'bg-rose-600 text-white border-rose-600',
  },
  {
    id: 'amber',
    label: 'Amber',
    swatch: 'bg-amber-500',
    dotColor: '#F59E0B',
    bg: 'bg-amber-50/80 dark:bg-amber-500/15',
    chipBg: 'bg-slate-50 dark:bg-white/8',
    border: 'border-amber-200/80 dark:border-amber-500/30',
    text: 'text-amber-700 dark:text-amber-300',
    glyph: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-amber-500',
    ring: 'ring-amber-400/50',
    activeBg: 'bg-amber-500 text-white border-amber-500',
  },
];

export const SESSION_ACCENT_MAP = Object.fromEntries(
  SESSION_ACCENTS.map((accent) => [accent.id, accent])
);

export const FULLBODY_TARGETS = [
  { id: 'biceps', label: 'Biceps', target: 3 },
  { id: 'triceps', label: 'Triceps', target: 3 },
  { id: 'back', label: 'Back', target: 2 },
  { id: 'abs', label: 'Abs', target: 2 },
  { id: 'legs', label: 'Legs', target: 3 },
  { id: 'shoulders', label: 'Shoulders', target: 2 },
  { id: 'chest', label: 'Chest', target: 3 },
];

export const DEFAULT_SESSION_TYPES = [
  {
    id: 'push',
    name: 'Push',
    label: 'Push',
    subtitle: 'Shoulders · Triceps · Chest (3×2)',
    icon: 'lightning',
    color: 'cyan',
    isDefault: true,
    targets: [
      { id: 'push_shoulders', label: 'Shoulders', target: 6, machines: 2, setsPerMachine: 3 },
      { id: 'push_triceps', label: 'Triceps', target: 6, machines: 2, setsPerMachine: 3 },
      { id: 'push_chest', label: 'Chest', target: 6, machines: 2, setsPerMachine: 3 },
    ],
  },
  {
    id: 'pull',
    name: 'Pull',
    label: 'Pull',
    subtitle: 'Back · Biceps · Forearms (3×2)',
    icon: 'fire',
    color: 'sky',
    isDefault: true,
    targets: [
      { id: 'pull_back', label: 'Back', target: 6, machines: 2, setsPerMachine: 3 },
      { id: 'pull_biceps', label: 'Biceps', target: 6, machines: 2, setsPerMachine: 3 },
      { id: 'pull_forearms', label: 'Forearms', target: 6, machines: 2, setsPerMachine: 3 },
    ],
  },
  {
    id: 'leg',
    name: 'Leg',
    label: 'Leg',
    subtitle: 'Legs · Abs (3×2)',
    icon: 'sun',
    color: 'emerald',
    isDefault: true,
    targets: [
      { id: 'leg_legs', label: 'Legs', target: 6, machines: 2, setsPerMachine: 3 },
      { id: 'leg_abs', label: 'Abs', target: 6, machines: 2, setsPerMachine: 3 },
    ],
  },
  {
    id: 'fullbody',
    name: 'Fullbody',
    label: 'Fullbody',
    subtitle: 'Complete Split Checklist',
    icon: 'full',
    color: 'indigo',
    isDefault: true,
    targets: FULLBODY_TARGETS.map((item) => ({ ...item })),
  },
];

const OLD_DEFAULT_SIGNATURES = {
  push: 'push_chest:3|push_shoulders:3|push_triceps:2',
  pull: 'pull_back:3|pull_biceps:3|pull_forearms:2',
  leg: 'leg_quads:3|leg_ham:3|leg_abs:2',
  fullbody: 'biceps:3|triceps:3|back:2|abs:2|legs:3|shoulders:2|chest:3',
};

function targetSignature(targets = []) {
  return targets.map((t) => `${t.id}:${t.target}`).join('|');
}

/**
 * One-time safe migration: upgrades untouched old default splits (push/pull/leg/fullbody)
 * to the new 3x2 machine target structure while preserving all custom splits and
 * any user-modified targets.
 */
export function migrateDefaultSessionTypes(existingTypes) {
  if (!Array.isArray(existingTypes) || existingTypes.length === 0) {
    return { changed: true, nextTypes: DEFAULT_SESSION_TYPES };
  }
  const defaultMap = Object.fromEntries(DEFAULT_SESSION_TYPES.map((d) => [d.id, d]));
  let changed = false;

  const nextTypes = existingTypes.map((item) => {
    const oldSig = OLD_DEFAULT_SIGNATURES[item?.id];
    const nextDef = defaultMap[item?.id];
    if (!oldSig || !nextDef) return item;
    if (targetSignature(item.targets) === oldSig) {
      changed = true;
      return {
        ...item,
        name: item.name || item.label || nextDef.name,
        label: item.name || item.label || nextDef.label,
        subtitle: nextDef.subtitle,
        targets: nextDef.targets.map((t) => ({ ...t })),
      };
    }
    return item;
  });

  return { changed, nextTypes };
}

export const RECOMMENDED_SPLIT_TEMPLATES = [
  {
    key: 'upper',
    name: 'Upper',
    subtitle: 'Chest · Back · Shoulders · Arms',
    icon: 'lightning',
    color: 'sky',
    targets: [
      { label: 'Chest', target: 3 },
      { label: 'Back', target: 3 },
      { label: 'Shoulders', target: 2 },
      { label: 'Arms', target: 3 },
    ],
  },
  {
    key: 'lower',
    name: 'Lower',
    subtitle: 'Quads · Hamstrings · Calves · Abs',
    icon: 'sun',
    color: 'emerald',
    targets: [
      { label: 'Quads', target: 3 },
      { label: 'Hamstrings', target: 3 },
      { label: 'Calves', target: 2 },
      { label: 'Abs', target: 2 },
    ],
  },
  {
    key: 'arms_core',
    name: 'Arms & Core',
    subtitle: 'Biceps · Triceps · Forearms · Abs',
    icon: 'weight',
    color: 'violet',
    targets: [
      { label: 'Biceps', target: 3 },
      { label: 'Triceps', target: 3 },
      { label: 'Forearms', target: 2 },
      { label: 'Abs', target: 3 },
    ],
  },
  {
    key: 'cardio_mobility',
    name: 'Cardio & Mobility',
    subtitle: 'Cardio · Stretch · Core',
    icon: 'heart',
    color: 'rose',
    targets: [
      { label: 'Cardio', target: 1 },
      { label: 'Stretch', target: 2 },
      { label: 'Core', target: 2 },
    ],
  },
];

/**
 * Hydrates a split definition with its accent color classes WITHOUT ever
 * overwriting the split's own `id`, `name`, or `label`.
 */
export function hydrateSessionType(typeDef) {
  const accent = SESSION_ACCENT_MAP[typeDef?.color] || SESSION_ACCENT_MAP.cyan;
  const { id: accentId, label: _accentLabel, ...accentStyles } = accent;
  const targets = Array.isArray(typeDef?.targets) ? typeDef.targets : [];
  const name =
    String(typeDef?.name || typeDef?.label || 'Session').trim() || 'Session';
  const id = String(typeDef?.id || 'session').trim();

  return {
    ...accentStyles,
    ...typeDef,
    id,
    name,
    label: name,
    color: accentId,
    icon: typeDef?.icon || 'lightning',
    subtitle: typeDef?.subtitle || '',
    targets,
    totalSets: targets.reduce((sum, item) => sum + (Number(item.target) || 0), 0),
  };
}

export function resolveSessionType(typeId, sessionTypes = DEFAULT_SESSION_TYPES) {
  const list =
    Array.isArray(sessionTypes) && sessionTypes.length > 0
      ? sessionTypes
      : DEFAULT_SESSION_TYPES;
  const found = list.find((item) => item.id === typeId);
  if (found) return hydrateSessionType(found);

  const fallbackName = typeId
    ? String(typeId).slice(0, 1).toUpperCase() + String(typeId).slice(1)
    : 'Session';

  return hydrateSessionType({
    id: typeId || 'custom',
    name: fallbackName,
    label: fallbackName,
    subtitle: 'Custom Split',
    icon: 'diamond',
    color: 'cyan',
    isDefault: false,
    targets: [],
  });
}

const MUSCLE_SYNONYMS = {
  Shoulders: ['shoulders', 'shoulder', 'delt', 'delts', 'upper'],
  Chest: ['chest', 'pec', 'pecs', 'press', 'upper'],
  Triceps: ['triceps', 'tricep', 'arms', 'arm', 'upper'],
  Back: ['back', 'lat', 'lats', 'row', 'upper'],
  Biceps: ['biceps', 'bicep', 'curl', 'arms', 'arm', 'upper'],
  Forearms: ['forearms', 'forearm', 'grip', 'arms', 'arm'],
  Legs: ['legs', 'leg', 'quad', 'quads', 'hamstring', 'hamstrings', 'squat', 'calves', 'calf', 'glute', 'glutes', 'lower'],
  Quads: ['quads', 'quad', 'legs', 'leg', 'squat', 'lower'],
  Hamstrings: ['hamstrings', 'hamstring', 'legs', 'leg', 'rdl', 'lower'],
  Glutes: ['glutes', 'glute', 'hip', 'legs', 'leg', 'lower'],
  Calves: ['calves', 'calf', 'legs', 'leg', 'lower'],
  Abs: ['abs', 'ab', 'core', 'lower'],
  Core: ['core', 'abs', 'ab', 'oblique', 'plank', 'lower'],
  Cardio: ['cardio', 'conditioning', 'run', 'running', 'mobility', 'hiit'],
};

/**
 * Checks whether an exercise belongs to a given split.
 * 1) Explicit `exercise.splitIds` wins if populated.
 * 2) Otherwise auto-matches `fullbody` (all), category (`push`/`pull`/`leg`),
 *    or muscle group synonyms against the split's targets and subtitle.
 */
export function doesExerciseMatchSplit(exercise, split) {
  if (!exercise || !split) return true;
  if (Array.isArray(exercise.splitIds) && exercise.splitIds.length > 0) {
    return exercise.splitIds.includes(split.id);
  }
  if (split.id === 'fullbody') return true;

  const muscleInfo = MUSCLE_GROUP_MAP[exercise.muscleGroup];
  if (muscleInfo && muscleInfo.category === split.id) return true;

  const haystack = [
    split.name || split.label || '',
    split.subtitle || '',
    ...(Array.isArray(split.targets) ? split.targets.map((t) => t.label || '') : []),
  ]
    .join(' ')
    .toLowerCase();

  const keywords = MUSCLE_SYNONYMS[exercise.muscleGroup] || [
    String(exercise.muscleGroup || '').toLowerCase(),
  ];
  return keywords.some((kw) => kw && haystack.includes(kw));
}

/**
 * Case-insensitive exact match from a split target label to a tracked Lift.
 */
export function findLinkedExercise(label, exercises = []) {
  const key = String(label || '').trim().toLowerCase();
  if (!key || !Array.isArray(exercises)) return null;
  return (
    exercises.find(
      (ex) => String(ex?.name || '').trim().toLowerCase() === key
    ) || null
  );
}

/**
 * Shared target breakdown helper (keeps stored `machines`/`setsPerMachine` keys
 * backwards-compatible while presenting E1-E4 exercises in the UI).
 * Auto-linked lifts (`isLinked = true`) are always locked to 1 exercise.
 */
export function getTargetSpec(item, isLinked = false) {
  const targetCount = Math.max(1, Number(item?.target) || 1);
  const count = Math.min(4, Math.floor(Number(item?.machines) || 0));
  const setsEach = Math.floor(Number(item?.setsPerMachine) || 0);
  if (isLinked) {
    const singleSets = count >= 2 && setsEach >= 1 ? setsEach : targetCount;
    return { isMulti: false, exercisesCount: 1, setsEach: singleSets, total: singleSets };
  }
  if (count >= 2 && setsEach >= 1) {
    return { isMulti: true, exercisesCount: count, setsEach, total: count * setsEach };
  }
  if (!item?.machines && targetCount === 6) {
    return { isMulti: true, exercisesCount: 2, setsEach: 3, total: 6 };
  }
  return { isMulti: false, exercisesCount: 1, setsEach: targetCount, total: targetCount };
}

export const WORKOUT_TYPES = DEFAULT_SESSION_TYPES.map(hydrateSessionType);
export const WORKOUT_TYPE_MAP = Object.fromEntries(
  WORKOUT_TYPES.map((type) => [type.id, type])
);
