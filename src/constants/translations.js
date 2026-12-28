import { TRANSLATIONS_EN } from './translationsEn.js';
import { TRANSLATIONS_DA } from './translationsDa.js';

export const TRANSLATIONS = {
  en: TRANSLATIONS_EN,
  da: TRANSLATIONS_DA,
};

export const MUSCLE_LABELS_DA = {
  Chest: 'Bryst',
  Back: 'Ryg',
  Shoulders: 'Skuldre',
  Quads: 'Forlår',
  Hamstrings: 'Baglår',
  Calves: 'Læg',
  Legs: 'Ben',
  Biceps: 'Biceps',
  Triceps: 'Triceps',
  Forearms: 'Underarme',
  Arms: 'Arme',
  Abs: 'Mave',
  Core: 'Core',
  Glutes: 'Baller',
  Cardio: 'Cardio',
  'Full Body': 'Helkrop',
  Fullbody: 'Helkrop',
  Other: 'Andet',
};

export function getLocale(lang = 'en') {
  return lang === 'da' ? 'da-DK' : 'en-GB';
}

export function translate(lang, key, params) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let str = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  if (params && typeof params === 'object') {
    for (const [k, v] of Object.entries(params)) {
      str = str.replaceAll(`{${k}}`, String(v ?? ''));
    }
  }
  return str;
}

export function translateMuscleGroup(lang, group) {
  const raw = String(group || '').trim();
  if (!raw) return '';
  if (lang !== 'da') return raw;
  return MUSCLE_LABELS_DA[raw] || raw;
}
