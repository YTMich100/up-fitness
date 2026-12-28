import React, { useMemo, useRef } from 'react';
import { BottomSheet } from './BottomSheet.jsx';
import { GlyphBadge } from './GlyphBadge.jsx';
import { DottedIcon } from './DottedIcon.jsx';
import { EditIcon } from '../constants/glyphs.jsx';
import {
  resolveSessionType,
  findLinkedExercise,
  getTargetSpec,
} from '../constants/workouts.js';
import {
  sortHistoryChronologically,
  parseWeight,
  formatDeltaBadge,
  formatWeightDisplay,
} from '../utils/weight.js';
import { formatFullDate } from '../utils/dates.js';
import { useI18n } from '../hooks/useI18n.jsx';

function formatDuration(durationSec) {
  const secs = Math.floor(Number(durationSec) || 0);
  if (secs <= 0) return '';
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${Math.max(1, mins)}m`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}

/**
 * Read-only Session Preview sheet opened when tapping a session glyph in Home's
 * Monthly Timeline. Includes a top-right Edit button to jump into Edit Session.
 */
export const SessionPreviewSheet = React.memo(function SessionPreviewSheet({
  open,
  session,
  sessionTypes = [],
  exercises = [],
  deltaMode = 'start',
  onClose,
  onEdit,
}) {
  const { lang, t } = useI18n();
  const lastSessionRef = useRef(session);
  if (session) lastSessionRef.current = session;
  const activeSession = session || lastSessionRef.current;

  const liftsThatDay = useMemo(() => {
    if (!activeSession?.date) return [];
    const targetDate = activeSession.date;
    const rows = [];

    for (const ex of exercises) {
      const sorted = sortHistoryChronologically(ex.history || []);
      const onDateIndices = [];
      for (let i = 0; i < sorted.length; i += 1) {
        if (sorted[i].date === targetDate) onDateIndices.push(i);
      }
      if (onDateIndices.length === 0) continue;

      const latestIdx = onDateIndices[onDateIndices.length - 1];
      const latestEntry = sorted[latestIdx];
      let delta = 0;

      if (latestIdx > 0) {
        const baseline = deltaMode === 'last' ? sorted[latestIdx - 1] : sorted[0];
        const latestNum = parseWeight(latestEntry.raw).numeric;
        const baseNum = parseWeight(baseline.raw).numeric;
        if (Number.isFinite(latestNum) && Number.isFinite(baseNum)) {
          delta = Math.round((latestNum - baseNum) * 100) / 100;
        }
      }

      rows.push({
        exercise: ex,
        display: formatWeightDisplay(latestEntry.raw, ex.unit, ex.perSide),
        badge: delta > 0 ? formatDeltaBadge(delta, ex.unit) : '',
      });
    }

    return rows;
  }, [activeSession?.date, exercises, deltaMode]);

  if (!activeSession) return null;

  const meta = resolveSessionType(activeSession.type, sessionTypes);
  const targets = meta.targets || [];
  const hasRecordedSets =
    activeSession.completedSets &&
    typeof activeSession.completedSets === 'object' &&
    Object.keys(activeSession.completedSets).length > 0;
  const completedMap = hasRecordedSets ? activeSession.completedSets : {};
  const durationLabel = formatDuration(activeSession.durationSec);

  const summary = targets.reduce(
    (acc, item) => {
      const isLinked = Boolean(findLinkedExercise(item.label, exercises));
      const spec = getTargetSpec(item, isLinked);
      acc.plannedTotal += spec.total;
      if (spec.isMulti) {
        for (let i = 0; i < spec.exercisesCount; i += 1) {
          const key = `${item.id}__m${i + 1}`;
          acc.completedTotal += Math.min(spec.setsEach, Number(completedMap[key]) || 0);
        }
      } else {
        const raw = Number(completedMap[item.id] ?? (isLinked ? completedMap[`${item.id}__m1`] : 0)) || 0;
        acc.completedTotal += Math.min(spec.total, raw);
      }
      return acc;
    },
    { plannedTotal: 0, completedTotal: 0 }
  );

  return (
    <BottomSheet
      open={open && Boolean(session)}
      onClose={onClose}
      title={meta.name}
      titleLeading={<GlyphBadge sessionType={meta} size="md" />}
      subtitle={`${formatFullDate(activeSession.date, lang)}${durationLabel ? ` · ${durationLabel}` : ''}`}
      headerAction={
        onEdit ? (
          <button
            type="button"
            onClick={() => onEdit(activeSession)}
            aria-label={t('common.edit')}
            className="min-h-[38px] px-3 rounded-full bg-slate-50 border border-slate-200/80 text-slate-700 hover:text-cyan-700 hover:border-cyan-200 inline-flex items-center gap-1.5 text-xs font-semibold active:scale-95 active:translate-y-[2px] transition-all duration-150 ease-out"
          >
            <EditIcon className="w-3.5 h-3.5" />
            <span>{t('common.edit')}</span>
          </button>
        ) : null
      }
    >
      <div className="space-y-4">
        {/* Targets & Sets Summary */}
        <div className="rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/8 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t('preview.targetsAndSets')}
            </h3>
            <span
              className={`tabular-nums text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${meta.bg} ${meta.border} ${meta.text}`}
            >
              {hasRecordedSets
                ? `${summary.completedTotal}/${summary.plannedTotal} ${t('common.sets')}`
                : `${summary.plannedTotal} ${summary.plannedTotal === 1 ? t('common.set') : t('common.sets')}`}
            </span>
          </div>

          {targets.length === 0 ? (
            <p className="text-xs text-slate-500">
              {t('preview.noTargets', { name: meta.name })}
            </p>
          ) : (
            <div className="space-y-2">
              {targets.map((item) => {
                const linked = findLinkedExercise(item.label, exercises);
                const spec = getTargetSpec(item, Boolean(linked));
                const singleRaw =
                  Number(completedMap[item.id] ?? (linked ? completedMap[`${item.id}__m1`] : 0)) || 0;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#14171D] border border-slate-200/70 dark:border-white/8 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {linked && (
                        <span className="text-rose-600 dark:text-rose-400 shrink-0">
                          <DottedIcon name={linked.icon || 'dumbbell'} className="w-4 h-4" />
                        </span>
                      )}
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {item.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 flex-wrap justify-end">
                      {spec.isMulti ? (
                        Array.from({ length: spec.exercisesCount }).map((_, idx) => {
                          const key = `${item.id}__m${idx + 1}`;
                          const done = Math.min(spec.setsEach, Number(completedMap[key]) || 0);
                          return (
                            <span
                              key={key}
                              className={`tabular-nums text-[11px] font-semibold px-2 py-0.5 rounded-full border ${meta.bg} ${meta.border} ${meta.text}`}
                            >
                              {hasRecordedSets ? `E${idx + 1} ${done}/${spec.setsEach}` : `E${idx + 1} ${spec.setsEach}x`}
                            </span>
                          );
                        })
                      ) : (
                        <span
                          className={`tabular-nums text-[11px] font-semibold px-2 py-0.5 rounded-full border ${meta.bg} ${meta.border} ${meta.text}`}
                        >
                          {hasRecordedSets
                            ? `${Math.min(spec.total, singleRaw)}/${spec.total}`
                            : `${spec.total} ${spec.total === 1 ? t('common.set') : t('common.sets')}`}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {targets.some((item) =>
                getTargetSpec(item, Boolean(findLinkedExercise(item.label, exercises))).isMulti
              ) && (
                <p className="text-[11px] leading-snug text-slate-500 pt-1">
                  {t('session.eHintShort')}
                </p>
              )}
            </div>
          )}
        </div>

        {/* PR & Lifts Logged That Day (omitted if empty) */}
        {liftsThatDay.length > 0 && (
          <div className="rounded-2xl bg-slate-50 dark:bg-[#1B1F28] border border-slate-200/80 dark:border-white/8 p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('preview.prAndLifts')}
            </h3>
            <div className="space-y-2">
              {liftsThatDay.map(({ exercise: ex, display, badge }) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white dark:bg-[#14171D] border border-slate-200/70 dark:border-white/8 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-rose-500/10 dark:bg-rose-500/20 border border-rose-200/70 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                      <DottedIcon name={ex.icon || 'dumbbell'} className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {ex.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {badge && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/20 border border-rose-200/90 dark:border-rose-500/30 text-rose-600 dark:text-rose-300 tabular-nums text-[11px] font-bold">
                        {badge}
                      </span>
                    )}
                    <span className="font-dot text-lg leading-none text-slate-900 dark:text-white">
                      {display.value}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {display.perSideTag ? `${display.perSideTag} ` : ''}
                      {display.unitLabel.toLowerCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Session Note (omitted if empty) */}
        {activeSession.note?.trim() && (
          <div className={`rounded-2xl border p-4 space-y-1 ${meta.bg} ${meta.border}`}>
            <h3 className={`text-[11px] font-semibold uppercase tracking-wider ${meta.text}`}>
              {t('preview.note')}
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {activeSession.note}
            </p>
          </div>
        )}
      </div>
    </BottomSheet>
  );
});
