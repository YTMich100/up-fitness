import React, { createContext, useContext, useEffect, useMemo } from 'react';
import {
  getLocale,
  translate,
  translateMuscleGroup,
} from '../constants/translations.js';

const I18nContext = createContext({
  lang: 'en',
  locale: 'en-GB',
  t: (key, params) => translate('en', key, params),
  tMuscle: (group) => group,
});

export function I18nProvider({ language = 'en', children }) {
  const lang = language === 'da' ? 'da' : 'en';

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      locale: getLocale(lang),
      t: (key, params) => translate(lang, key, params),
      tMuscle: (group) => translateMuscleGroup(lang, group),
    }),
    [lang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
