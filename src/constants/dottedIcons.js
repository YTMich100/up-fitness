import { ICON_GRIDS } from './iconGrids.js';

/**
 * Pure dot-matrix icon metadata and bitmaps (decoupled from JSX so utilities
 * and storage validators can import without pulling in React components).
 */
export const ICON_MATRICES = ICON_GRIDS;

// 25 icons ordered logically across 4 groups (Splits, Body Parts, Equipment, Energy & Goals)
export const SPLIT_DOTTED_ICONS = [
  // Group 1 — Split & Direction
  { id: 'up', label: 'Up' },
  { id: 'down', label: 'Down' },
  { id: 'full', label: 'Full' },
  { id: 'crosshair', label: 'Crosshair' },
  // Group 2 — Body Parts
  { id: 'chest', label: 'Chest' },
  { id: 'abs', label: 'Abs' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'bicep', label: 'Bicep' },
  { id: 'leg', label: 'Leg' },
  // Group 3 — Equipment & Weights
  { id: 'weight', label: 'Weight' },
  { id: 'kettlebell', label: 'Kettlebell' },
  { id: 'weight_plate', label: 'Plate' },
  { id: 'sandbag', label: 'Sandbag' },
  { id: 'rope', label: 'Rope' },
  { id: 'running_belt', label: 'Treadmill' },
  { id: 'box_kg', label: 'KG' },
  { id: 'box_lbs', label: 'LBS' },
  // Group 4 — Energy, Cardio & Goals
  { id: 'lightning', label: 'Lightning' },
  { id: 'fire', label: 'Fire' },
  { id: 'dynamite', label: 'Dynamite' },
  { id: 'wave', label: 'Wave' },
  { id: 'heart', label: 'Heart' },
  { id: 'sun', label: 'Sun' },
  { id: 'mountain', label: 'Mountain' },
  { id: 'trophy', label: 'Trophy' },
];

export const EXERCISE_PICKER_ICONS = SPLIT_DOTTED_ICONS;
export const DOTTED_ICONS = SPLIT_DOTTED_ICONS;

// Silent legacy fallback aliases so previously saved splits/lifts never break
const LEGACY_ALIASES = {
  arrowUp: 'up',
  grid: 'full',
  target: 'crosshair',
  dumbbell: 'weight',
  barbell: 'weight',
  bench: 'chest',
  squat: 'leg',
  overhead: 'shoulders',
  deadlift: 'weight',
  plate: 'weight_plate',
  cable: 'rope',
  bolt: 'lightning',
  flame: 'fire',
  starburst: 'sun',
  curl: 'bicep',
  pullup: 'bicep',
  crown: 'trophy',
  diamond: 'trophy',
  moon: 'sun',
  shield: 'full',
  sword: 'lightning',
  stopwatch: 'running_belt',
};

export function normalizeIconId(id, fallback = 'lightning') {
  if (id && ICON_MATRICES[id]) return id;
  if (id && LEGACY_ALIASES[id]) return LEGACY_ALIASES[id];
  return fallback;
}

export const DOTTED_ICON_MAP = {
  ...Object.fromEntries(DOTTED_ICONS.map((icon) => [icon.id, ICON_MATRICES[icon.id]])),
  ...Object.fromEntries(
    Object.entries(LEGACY_ALIASES).map(([oldKey, targetKey]) => [
      oldKey,
      ICON_MATRICES[targetKey],
    ])
  ),
};

function buildDotPoints(rows) {
  const numRows = rows.length;
  const numCols = rows[0]?.length || 15;
  const maxDim = Math.max(numRows, numCols);
  const step = 21 / (maxDim - 1);
  const startX = 13.5 - ((numCols - 1) * step) / 2;
  const startY = 13.5 - ((numRows - 1) * step) / 2;
  const r = Number((step * 0.42).toFixed(2));

  const points = [];
  for (let rIdx = 0; rIdx < numRows; rIdx += 1) {
    const rowStr = rows[rIdx];
    for (let cIdx = 0; cIdx < rowStr.length; cIdx += 1) {
      if (rowStr[cIdx] === '1') {
        points.push({
          key: `${rIdx}-${cIdx}`,
          cx: Number((startX + cIdx * step).toFixed(2)),
          cy: Number((startY + rIdx * step).toFixed(2)),
          r,
        });
      }
    }
  }
  return points;
}

const basePoints = Object.fromEntries(
  Object.entries(ICON_MATRICES).map(([id, rows]) => [id, buildDotPoints(rows)])
);

export const ICON_DOT_POINTS = {
  ...basePoints,
  ...Object.fromEntries(
    Object.entries(LEGACY_ALIASES).map(([oldKey, targetKey]) => [
      oldKey,
      basePoints[targetKey],
    ])
  ),
};
