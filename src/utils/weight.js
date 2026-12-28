export const KG_TO_LBS = 2.20462;

export const OTHER_UNITS = ['min', 'km', 'm', 'lvl', 'flr', 'reps', 'kcal'];

const OTHER_UNIT_SET = new Set(OTHER_UNITS);

export function isWeightUnit(unit) {
  const lower = String(unit || 'Kg').toLowerCase();
  return lower === 'kg' || lower === 'lbs';
}

export function normalizeUnit(unit, fallback = 'Kg') {
  const lower = String(unit || '').trim().toLowerCase();
  if (lower === 'kg') return 'Kg';
  if (lower === 'lbs') return 'Lbs';
  if (OTHER_UNIT_SET.has(lower)) return lower;
  return fallback;
}

const UNIT_STEPS_MAP = {
  kg: [-2.5, 2.5, 5],
  lbs: [-2.5, 2.5, 5],
  min: [-5, 5, 10],
  km: [-0.5, 0.5, 1],
  m: [-100, 100, 250],
  lvl: [-1, 1, 2],
  flr: [-1, 1, 2],
  reps: [-1, 1, 5],
  kcal: [-25, 25, 50],
};

export function getUnitSteps(unit = 'Kg') {
  const lower = String(unit || 'Kg').toLowerCase();
  return UNIT_STEPS_MAP[lower] || UNIT_STEPS_MAP.kg;
}

/**
 * Converts a numeric weight value between 'Kg' and 'Lbs'.
 */
export function convertWeight(value, fromUnit = 'Kg', toUnit = 'Kg') {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const from = String(fromUnit || 'Kg').toLowerCase() === 'lbs' ? 'lbs' : 'kg';
  const to = String(toUnit || 'Kg').toLowerCase() === 'lbs' ? 'lbs' : 'kg';
  if (from === to) return Math.round(num * 100) / 100;
  const converted = from === 'kg' ? num * KG_TO_LBS : num / KG_TO_LBS;
  return Math.round(converted * 100) / 100;
}

export function formatNumber(value) {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/**
 * Parses a single weight ("50", "54.5", "54,5") or range ("15-20", "20–25").
 * Returns { valid, isRange, min, max, numeric, normalized }.
 * `numeric` uses the exact number for single values and the midpoint for ranges.
 */
export function parseWeight(raw) {
  const cleaned = String(raw ?? '')
    .trim()
    .replace(/,/g, '.')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, '');

  if (!cleaned) {
    return { valid: false, isRange: false, min: NaN, max: NaN, numeric: NaN, normalized: '' };
  }

  const singleMatch = /^(\d+(?:\.\d+)?)$/.exec(cleaned);
  if (singleMatch) {
    const val = parseFloat(singleMatch[1]);
    if (!Number.isFinite(val) || val < 0) {
      return { valid: false, isRange: false, min: NaN, max: NaN, numeric: NaN, normalized: cleaned };
    }
    return {
      valid: true,
      isRange: false,
      min: val,
      max: val,
      numeric: val,
      normalized: formatNumber(val),
    };
  }

  const rangeMatch = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/.exec(cleaned);
  if (rangeMatch) {
    const a = parseFloat(rangeMatch[1]);
    const b = parseFloat(rangeMatch[2]);
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < 0) {
      return { valid: false, isRange: true, min: NaN, max: NaN, numeric: NaN, normalized: cleaned };
    }
    const min = Math.min(a, b);
    const max = Math.max(a, b);
    const numeric = Math.round(((min + max) / 2) * 100) / 100;
    return {
      valid: true,
      isRange: true,
      min,
      max,
      numeric,
      normalized: min === max ? formatNumber(min) : `${formatNumber(min)}-${formatNumber(max)}`,
    };
  }

  return { valid: false, isRange: false, min: NaN, max: NaN, numeric: NaN, normalized: cleaned };
}

/**
 * Adjusts a single weight or both bounds of a range by `step`, clamped at 0.
 */
export function adjustWeightString(raw, step) {
  const parsed = parseWeight(raw);
  if (!parsed.valid) {
    return formatNumber(Math.max(0, step));
  }
  if (parsed.isRange) {
    const nextMin = Math.max(0, parsed.min + step);
    const nextMax = Math.max(0, parsed.max + step);
    return nextMin === nextMax
      ? formatNumber(nextMin)
      : `${formatNumber(nextMin)}-${formatNumber(nextMax)}`;
  }
  return formatNumber(Math.max(0, parsed.min + step));
}

export function sortHistoryChronologically(history = []) {
  return [...history].sort((a, b) => {
    const dateDiff = String(a.date || '').localeCompare(String(b.date || ''));
    if (dateDiff !== 0) return dateDiff;
    return (Number(a.loggedAt) || 0) - (Number(b.loggedAt) || 0);
  });
}

export function getLatestEntry(history = []) {
  const sorted = sortHistoryChronologically(history);
  return sorted.length > 0 ? sorted[sorted.length - 1] : null;
}

/**
 * Calculates improvement delta comparing latest entry against either:
 * - 'start': first chronological entry
 * - 'last': immediately preceding entry
 */
export function calculateDelta(history = [], mode = 'start') {
  const sorted = sortHistoryChronologically(history);
  if (sorted.length < 2) {
    const only = sorted[0] ? parseWeight(sorted[0].raw).numeric : NaN;
    return {
      hasBaseline: false,
      delta: 0,
      baselineValue: Number.isFinite(only) ? only : 0,
      latestValue: Number.isFinite(only) ? only : 0,
      baselineEntry: sorted[0] || null,
      latestEntry: sorted[0] || null,
      isPositive: false,
    };
  }

  const latestEntry = sorted[sorted.length - 1];
  const baselineEntry = mode === 'last' ? sorted[sorted.length - 2] : sorted[0];

  const latestParsed = parseWeight(latestEntry.raw);
  const baselineParsed = parseWeight(baselineEntry.raw);

  if (!latestParsed.valid || !baselineParsed.valid) {
    return {
      hasBaseline: false,
      delta: 0,
      baselineValue: 0,
      latestValue: 0,
      baselineEntry,
      latestEntry,
      isPositive: false,
    };
  }

  const delta = Math.round((latestParsed.numeric - baselineParsed.numeric) * 100) / 100;

  return {
    hasBaseline: true,
    delta,
    baselineValue: baselineParsed.numeric,
    latestValue: latestParsed.numeric,
    baselineEntry,
    latestEntry,
    isPositive: delta > 0,
  };
}

export function formatDeltaBadge(delta, unit = 'Kg') {
  if (!Number.isFinite(delta) || delta === 0) return '';
  const sign = delta > 0 ? '+' : '';
  const unitLabel = String(unit || 'Kg').toLowerCase();
  return `${sign}${formatNumber(delta)} ${unitLabel}`;
}

export function formatWeightDisplay(raw, unit = 'Kg', perSide = false) {
  const parsed = parseWeight(raw);
  const value = parsed.valid ? parsed.normalized : String(raw || '0');
  const norm = normalizeUnit(unit, 'Kg');
  const weight = isWeightUnit(norm);
  return {
    value,
    perSideTag: weight && perSide ? '(2×)' : '',
    unitLabel: norm.toLowerCase(),
  };
}

export function getMaxHistoricalNumeric(history = []) {
  let max = -Infinity;
  for (const entry of history) {
    const parsed = parseWeight(entry.raw);
    if (parsed.valid && parsed.numeric > max) {
      max = parsed.numeric;
    }
  }
  return max === -Infinity ? 0 : max;
}
