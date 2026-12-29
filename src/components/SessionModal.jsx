import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BottomSheet } from './BottomSheet.jsx';
import { hydrateSessionType } from '../constants/workouts.js';
import {
  WorkoutGlyph,
  TrashIcon,
  EditIcon,
  PlusIcon,
  PlayIcon,
} from '../constants/glyphs.jsx';
import { getTodayISO } from '../utils/dates.js';
import { useI18n } from '../hooks/useI18n.jsx';

export const SessionModal = React.memo(function SessionModal({
  open,
  onClose,
  sessionTypes = [],
  editingSession = null,
  defaultType = 'push',
  onSave,
  onStartSession,
  onDelete,
  onOpenNewSplit,
  onEditSplit,
}) {
  const { t } = useI18n();
  const [type, setType] = useState(defaultType);
  const [date, setDate] = useState(getTodayISO());
  const [note, setNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const hydratedTypes = useMemo(
    () => sessionTypes.map(hydrateSessionType),
    [sessionTypes]
  );

  const editingRef = useRef(editingSession);
  editingRef.current = editingSession;
  const typesRef = useRef(hydratedTypes);
  typesRef.current = hydratedTypes;

  const editingId = editingSession?.id || null;

  useEffect(() => {
    if (!open) return;
    const editing = editingRef.current;
    const list = typesRef.current;
    const fallbackId = list[0]?.id || 'push';
    if (editing) {
      setType(list.some((item) => item.id === editing.type) ? editing.type : fallbackId);
      setDate(editing.date || getTodayISO());
      setNote(editing.note || '');
    } else {
      setType(list.some((item) => item.id === defaultType) ? defaultType : fallbackId);
      setDate(getTodayISO());
      setNote('');
    }
    setConfirmDelete(false);
  }, [open, editingId, defaultType]);

  const selectedType = hydratedTypes.some((item) => item.id === type)
    ? type
    : hydratedTypes[0]?.id || 'push';

  const handleQuickLog = (event) => {
    event?.preventDefault?.();
    onSave({
      id: editingSession?.id,
      type: selectedType,
      date: date || getTodayISO(),
      note,
    });
    onClose();
  };

  const handleStart = () => {
    onStartSession?.(selectedType);
    onClose();
  };

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDelete?.(editingSession.id);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={editingSession ? t('sessionModal.editTitle') : t('sessionModal.logTitle')}
      expandable
    >
      <div className="space-y-4 pb-2">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t('sessionModal.splitLabel')}
            </label>
            {onOpenNewSplit && (
              <button
                type="button"
                onClick={onOpenNewSplit}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-800 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/80 hover:bg-slate-200/70 active:scale-[0.96] active:translate-y-[1px] transition-all duration-150 ease-out"
              >
                <PlusIcon className="w-3 h-3" />
                <span>{t('common.newSplit')}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {hydratedTypes.map((item) => {
              const selected = selectedType === item.id;
              return (
                <div
                  key={item.id}
                  className="relative transition-transform duration-150 ease-out has-[>[data-split-card]:active]:scale-[0.97] has-[>[data-split-card]:active]:translate-y-[1px]"
                >
                  <button
                    type="button"
                    data-split-card="true"
                    onClick={() => setType(item.id)}
                    className={[
                      'w-full min-h-[78px] p-3 rounded-2xl border text-left transition-all duration-150 ease-out flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/40',
                      selected
                        ? `${item.activeBg} shadow-sm ring-2 ${item.ring}`
                        : 'bg-slate-50 dark:bg-[#1B1F28] border-slate-200/80 dark:border-white/10 hover:bg-slate-100/80 dark:hover:bg-[#232836] text-slate-800 dark:text-slate-100',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between pr-7">
                      <span className={selected ? 'text-white' : item.glyph}>
                        <WorkoutGlyph icon={item.icon} type={item.id} className="w-5 h-5" />
                      </span>
                      <span
                        className={[
                          'tabular-nums text-[11px] font-medium',
                          selected ? 'text-white/85' : 'text-slate-400',
                        ].join(' ')}
                      >
                        {item.totalSets > 0
                          ? `${item.totalSets} ${item.totalSets === 1 ? t('common.set') : t('common.sets')}`
                          : t('common.open')}
                      </span>
                    </div>
                    <div className="mt-2.5">
                      <div className="text-sm font-bold leading-tight truncate">
                        {item.name}
                      </div>
                      <div
                        className={[
                          'text-[11px] leading-snug mt-0.5 line-clamp-2',
                          selected ? 'text-white/80' : 'text-slate-500 dark:text-slate-400',
                        ].join(' ')}
                      >
                        {item.subtitle ||
                          `${item.targets.length} ${item.targets.length === 1 ? t('common.target') : t('common.targets')}`}
                      </div>
                    </div>
                  </button>

                  {onEditSplit && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditSplit(item);
                      }}
                      aria-label={`Edit ${item.name} split`}
                      className={[
                        'absolute top-2 right-2 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-150 ease-out active:scale-90 active:translate-y-[2px]',
                        selected
                          ? 'text-white/85 hover:bg-white/20'
                          : 'text-slate-400 hover:bg-slate-200/70 hover:text-cyan-700',
                      ].join(' ')}
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Primary action pair for new sessions */}
        {!editingSession && onStartSession && (
          <button
            type="button"
            onClick={handleStart}
            className="cyan-cta w-full min-h-[50px] rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <PlayIcon className="w-4 h-4" />
            <span>{t('sessionModal.startSession')}</span>
          </button>
        )}

        <hr className="divider-dotted" />

        <div className="grid grid-cols-1 gap-3">
          <div>
            <label
              htmlFor="session-date"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              {t('sessionModal.dateLabel')}
            </label>
            <input
              id="session-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="glass-input tabular-nums w-full min-h-[46px] rounded-2xl px-3.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="session-note"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              {t('sessionModal.noteLabel')}{' '}
              <span className="font-normal normal-case text-slate-400">({t('common.optional')})</span>
            </label>
            <textarea
              id="session-note"
              rows={2}
              value={note}
              maxLength={240}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('sessionModal.notePlaceholder')}
              className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm resize-none"
            />
          </div>
        </div>

        {editingSession ? (
          <button
            type="button"
            onClick={handleQuickLog}
            className="cyan-cta w-full min-h-[50px] rounded-full text-sm font-semibold active:scale-[0.98]"
          >
            {t('common.saveChanges')}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleQuickLog}
            className="w-full min-h-[46px] rounded-full text-sm font-semibold bg-slate-100 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-white/15 active:scale-[0.98] active:translate-y-[1px] transition-all duration-150 ease-out"
          >
            {t('sessionModal.quickLog')}
          </button>
        )}

        {editingSession && onDelete && (
          <button
            type="button"
            onClick={handleDelete}
            className={[
              'w-full min-h-[44px] rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 border transition active:scale-[0.98]',
              confirmDelete
                ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                : 'bg-rose-50/70 text-rose-600 border-rose-200/80 hover:bg-rose-100/70',
            ].join(' ')}
          >
            <TrashIcon className="w-4 h-4" />
            <span>{confirmDelete ? t('sessionModal.deleteConfirm') : t('sessionModal.delete')}</span>
          </button>
        )}
      </div>
    </BottomSheet>
  );
});
