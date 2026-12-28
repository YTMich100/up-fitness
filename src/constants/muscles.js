import { MUSCLE_GROUPS as CANONICAL_MUSCLE_GROUPS } from './exerciseTemplates.js';
import { MUSCLE_LABELS_DA } from './translations.js';

export { CANONICAL_MUSCLE_GROUPS };

const MUSCLE_CATEGORY_MAP = {
  Chest: 'push',
  Shoulders: 'push',
  Triceps: 'push',
  Back: 'pull',
  Biceps: 'pull',
  Forearms: 'pull',
  Legs: 'leg',
  Quads: 'leg',
  Hamstrings: 'leg',
  Glutes: 'leg',
  Calves: 'leg',
  Abs: 'leg',
  Core: 'leg',
  Cardio: 'cardio',
};

export const MUSCLE_GROUPS = CANONICAL_MUSCLE_GROUPS.map((name) => ({
  id: name,
  label: name,
  category: MUSCLE_CATEGORY_MAP[name] || 'leg',
}));

export const MUSCLE_GROUP_MAP = Object.fromEntries(
  MUSCLE_GROUPS.map((group) => [group.id, group])
);

export const LIFT_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'push', label: 'Push' },
  { id: 'pull', label: 'Pull' },
  { id: 'leg', label: 'Leg' },
];

const RECOGNIZED_MUSCLE_GROUP_SET = new Set([
  ...CANONICAL_MUSCLE_GROUPS.map((name) => name.toLowerCase()),
  ...Object.values(MUSCLE_LABELS_DA).map((name) => name.toLowerCase()),
]);

export function isRecognizedMuscleGroup(label) {
  const normalized = String(label || '').trim().toLowerCase();
  return normalized.length > 0 && RECOGNIZED_MUSCLE_GROUP_SET.has(normalized);
}
