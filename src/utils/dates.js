import { getLocale } from '../constants/translations.js';

function capitalizeFirst(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Local YYYY-MM-DD string (never UTC-shifted).
 */
export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthKey() {
  return getTodayISO().slice(0, 7);
}

export function getMonthKey(isoDate) {
  if (typeof isoDate === 'string' && /^\d{4}-\d{2}/.test(isoDate)) {
    return isoDate.slice(0, 7);
  }
  return getCurrentMonthKey();
}

export function formatShortMonth(dateObj, lang = 'en') {
  try {
    return new Intl.DateTimeFormat(getLocale(lang), { month: 'short' }).format(dateObj);
  } catch {
    return '';
  }
}

export function formatMonthHeading(monthKey, lang = 'en') {
  const match = /^(\d{4})-(\d{2})$/.exec(String(monthKey || ''));
  if (!match) return String(monthKey || '');
  const d = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  try {
    const formatted = new Intl.DateTimeFormat(getLocale(lang), {
      month: 'long',
      year: 'numeric',
    }).format(d);
    return capitalizeFirst(formatted);
  } catch {
    return String(monthKey || '');
  }
}

export function formatShortDate(isoDate, lang = 'en') {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ''));
  if (!match) return String(isoDate || '');
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  try {
    return new Intl.DateTimeFormat(getLocale(lang), {
      day: 'numeric',
      month: 'short',
    }).format(d);
  } catch {
    return String(isoDate || '');
  }
}

export function formatFullDate(isoDate, lang = 'en') {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ''));
  if (!match) return String(isoDate || '');
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  try {
    return new Intl.DateTimeFormat(getLocale(lang), {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return String(isoDate || '');
  }
}

/**
 * Groups sessions by YYYY-MM (newest month first).
 * Within each month, sessions are sorted chronologically (left -> right timeline).
 */
export function groupSessionsByMonth(sessions = [], lang = 'en') {
  const map = new Map();

  for (const session of sessions) {
    const key = getMonthKey(session.date);
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key).push(session);
  }

  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([monthKey, items]) => ({
      monthKey,
      label: formatMonthHeading(monthKey, lang),
      sessions: [...items].sort((a, b) => {
        const dateDiff = String(a.date || '').localeCompare(String(b.date || ''));
        if (dateDiff !== 0) return dateDiff;
        return (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0);
      }),
    }));
}
