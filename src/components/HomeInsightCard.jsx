import React, { useMemo, useState } from 'react';
import {
  getInsightsForLanguage,
  getDailyInsightIndex,
  getSeasonalGreeting,
} from '../constants/gymInsights.js';
import { useI18n } from '../hooks/useI18n.jsx';

/**
 * Clean, editorial homepage greeting & daily insight card.
 * Tapping subtly cycles to the next niche insight.
 */
export function HomeInsightCard({ displayName = '' }) {
  const { lang, t } = useI18n();
  const [insightIndex, setInsightIndex] = useState(() => getDailyInsightIndex());
  const list = getInsightsForLanguage(lang);
  const greeting = useMemo(
    () => getSeasonalGreeting(displayName, new Date(), lang),
    [displayName, lang]
  );
  const insight = list[insightIndex % list.length];

  const handleCycle = () => {
    setInsightIndex((prev) => (prev + 1) % list.length);
  };

  return (
    <button
      type="button"
      onClick={handleCycle}
      aria-label={t('home.cycleNote')}
      className="glass-card touch-manipulation w-full text-left rounded-3xl px-5 py-3.5 transition-transform duration-150 ease-out active:scale-[0.99] outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/35"
    >
      <p className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-snug">
        {greeting}
      </p>
      <p className="text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-400 mt-1">
        {insight}
      </p>
    </button>
  );
}
