import React, { useState, useMemo, useRef, useEffect } from 'react';
import { MUSCLE_GROUPS } from '../constants/muscles.js';
import {
  hydrateSessionType,
  doesExerciseMatchSplit,
} from '../constants/workouts.js';
import {
  PlusIcon,
  SearchIcon,
  LiftsIcon,
  CloseIcon,
  ChevronIcon,
  CheckIcon,
} from '../constants/glyphs.jsx';
import { DottedIcon } from '../components/DottedIcon.jsx';
import { ExerciseRow } from '../components/ExerciseRow.jsx';
import { LiftsOverviewChart } from '../components/LiftChart.jsx';
import { EmptyStateCard } from '../components/EmptyStateCard.jsx';
import { GlassCard } from '../components/GlassCard.jsx';
import { NO_AUTOFILL_PROPS } from '../utils/inputProps.js';
import { useI18n } from '../hooks/useI18n.jsx';

export function LiftsView({
  exercises,
  sessionTypes = [],
  deltaMode,
  onOpenAddExercise,
  onSelectExercise,
}) {
  const { t, tMuscle } = useI18n();
  const [selectedSplitId, setSelectedSplitId] = useState('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [query, setQuery] = useState('');
  const dropdownRef = useRef(null);

  const hydratedSplits = useMemo(
    () => sessionTypes.map(hydrateSessionType),
    [sessionTypes]
  );

  // If the currently filtered custom split was deleted, fall back to 'all'
  useEffect(() => {
    if (
      selectedSplitId !== 'all' &&
      !hydratedSplits.some((s) => s.id === selectedSplitId)
    ) {
      setSelectedSplitId('all');
    }
  }, [hydratedSplits, selectedSplitId]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [dropdownOpen]);

  const activeSplit = useMemo(
    () => hydratedSplits.find((s) => s.id === selectedSplitId) || null,
    [hydratedSplits, selectedSplitId]
  );

  const splitCounts = useMemo(() => {
    const counts = { all: exercises.length };
    for (const split of hydratedSplits) {
      counts[split.id] = exercises.filter((ex) =>
        doesExerciseMatchSplit(ex, split)
      ).length;
    }
    return counts;
  }, [exercises, hydratedSplits]);

  const groupedExercises = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return MUSCLE_GROUPS.map((group) => {
      const items = exercises
        .filter((ex) => ex.muscleGroup === group.id)
        .filter((ex) => (activeSplit ? doesExerciseMatchSplit(ex, activeSplit) : true))
        .filter((ex) =>
          normalizedQuery
            ? ex.name.toLowerCase().includes(normalizedQuery) ||
              ex.muscleGroup.toLowerCase().includes(normalizedQuery) ||
              tMuscle(ex.muscleGroup).toLowerCase().includes(normalizedQuery)
            : true
        );
      return { group, items };
    }).filter((section) => section.items.length > 0);
  }, [exercises, activeSplit, query, tMuscle]);

  const matchedExercises = useMemo(
    () => groupedExercises.flatMap((section) => section.items),
    [groupedExercises]
  );
  const totalMatches = matchedExercises.length;

  return (
    <div className="space-y-4 pb-[calc(5.5rem+var(--safe-bottom))]">
      {/* Clean Header (no title dot, no extra clutter toggles) */}
      <header className="flex items-center justify-between gap-2 px-0.5 pt-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
            {t('lifts.title')}
          </h1>
          <p className="tabular-nums text-xs font-medium text-slate-700 dark:text-slate-400 mt-1">
            {t('lifts.tracked', {
              count: exercises.length,
              unit: exercises.length === 1 ? t('common.exercise') : t('common.exercises'),
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddExercise}
          className="rose-cta min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.98] shrink-0 outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
        >
          <PlusIcon className="w-4 h-4 text-white" />
          <span>{t('common.add')}</span>
        </button>
      </header>

      {exercises.length === 0 ? (
        <EmptyStateCard
          accent="rose"
          icon={<LiftsIcon className="w-7 h-7" />}
          title={t('lifts.emptyTitle')}
          description={t('lifts.emptyDesc')}
          actionLabel={t('lifts.emptyCta')}
          onAction={onOpenAddExercise}
        />
      ) : (
        <>
          {/* Sticky Floating Search Input */}
          <div className="sticky top-2 z-20 bg-transparent border-none">
            <div className="relative">
              <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
              <input
                id="up_filter_x1"
                name="field_filter_x1"
                type="search"
                {...NO_AUTOFILL_PROPS}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('lifts.searchPlaceholder')}
                aria-label={t('lifts.searchPlaceholder')}
                className="glass-input-rose w-full min-h-[46px] rounded-full pl-10 pr-10 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-white/82 dark:bg-zinc-900/82 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_6px_20px_-10px_rgba(15,23,42,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_22px_-10px_rgba(0,0,0,0.5)] transition focus:bg-white/92 dark:focus:bg-zinc-900/92 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t('lifts.clearSearch')}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 absolute right-1.5 top-1/2 -translate-y-1/2 z-10 outline-none focus:outline-none"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Dynamic Frosted-Glass Split Filter Dropdown */}
          <div
            ref={dropdownRef}
            className={dropdownOpen ? 'relative z-30' : 'relative z-10'}
          >
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-white/82 dark:bg-zinc-900/82 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_8px_22px_-12px_rgba(15,23,42,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_24px_-12px_rgba(0,0,0,0.5)] flex items-center justify-between gap-3 text-left active:scale-[0.99] transition outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={activeSplit ? activeSplit.glyph : 'text-rose-600'}>
                  <DottedIcon
                    name={activeSplit ? activeSplit.icon : 'grid'}
                    className="w-[19px] h-[19px]"
                  />
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                  {activeSplit ? activeSplit.name : t('lifts.allSplits')}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="tabular-nums text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded-full">
                  {splitCounts[selectedSplitId] ?? 0}
                </span>
                <ChevronIcon
                  className={[
                    'w-4 h-4 text-slate-500 transition-transform duration-200',
                    dropdownOpen ? 'rotate-180 text-rose-600' : '',
                  ].join(' ')}
                />
              </div>
            </button>

            {dropdownOpen && (
              <div
                role="listbox"
                aria-label="Filter lifts by split"
                className="bg-white dark:bg-[#181B22] border border-slate-200/90 dark:border-white/10 shadow-lg absolute left-0 right-0 mt-2 rounded-2xl p-1.5 space-y-0.5 z-30"
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={selectedSplitId === 'all'}
                  onClick={() => {
                    setSelectedSplitId('all');
                    setDropdownOpen(false);
                  }}
                  className={[
                    'w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between gap-2 text-left transition outline-none focus:outline-none',
                    selectedSplitId === 'all'
                      ? 'bg-rose-500/12 dark:bg-rose-500/20 text-rose-950 dark:text-rose-200 font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 font-semibold',
                  ].join(' ')}
                >
                  <span className="flex items-center gap-2.5 text-sm">
                    <DottedIcon name="grid" className="w-[18px] h-[18px] text-rose-600" />
                    <span>{t('lifts.allSplits')}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums text-[11px] font-medium text-slate-500">
                      {splitCounts.all}
                    </span>
                    {selectedSplitId === 'all' && (
                      <CheckIcon className="w-3.5 h-3.5 text-rose-600" />
                    )}
                  </span>
                </button>

                <hr className="divider-dotted my-1" />

                {hydratedSplits.map((split) => {
                  const isSelected = selectedSplitId === split.id;
                  return (
                    <button
                      key={split.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setSelectedSplitId(split.id);
                        setDropdownOpen(false);
                      }}
                      className={[
                        'w-full min-h-[42px] px-3 rounded-xl flex items-center justify-between gap-2 text-left transition outline-none focus:outline-none',
                        isSelected
                          ? 'bg-rose-500/12 dark:bg-rose-500/20 text-rose-950 dark:text-rose-200 font-bold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 font-semibold',
                      ].join(' ')}
                    >
                      <span className="flex items-center gap-2.5 min-w-0 text-sm">
                        <span className={split.glyph}>
                          <DottedIcon name={split.icon} className="w-[18px] h-[18px]" />
                        </span>
                        <span className="truncate">{split.name}</span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        <span className="tabular-nums text-[11px] font-medium text-slate-500">
                          {splitCounts[split.id] ?? 0}
                        </span>
                        {isSelected && (
                          <CheckIcon className="w-3.5 h-3.5 text-rose-600" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Compact Performance Trend Graph */}
          {matchedExercises.length > 0 && (
            <LiftsOverviewChart exercises={matchedExercises} deltaMode={deltaMode} />
          )}

          {/* Muscle-grouped Exercise List */}
          {totalMatches === 0 ? (
            <GlassCard className="text-center py-8 px-4">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t('lifts.noMatchesTitle')}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {t('lifts.noMatchesDesc', {
                  split: activeSplit ? activeSplit.name : t('lifts.thisSplit'),
                })}
              </p>
            </GlassCard>
          ) : (
            <div className="space-y-4">
              {groupedExercises.map(({ group, items }) => (
                <section key={group.id} className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {tMuscle(group.id)}
                    </h2>
                    <span className="tabular-nums text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {items.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {items.map((exercise) => (
                      <ExerciseRow
                        key={exercise.id}
                        exercise={exercise}
                        deltaMode={deltaMode}
                        onClick={() => onSelectExercise(exercise.id)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
