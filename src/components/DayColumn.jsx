
import { useMemo, useState } from 'react'

import ActivityCard from './ActivityCard'
import ConfirmDialog from './ConfirmDialog'
import InlineEditor from './InlineEditor'
import { calculateDayTotals, formatDuration, formatMoney } from '../utils/helpers'

export default function DayColumn({
  day,
  days,
  activities,
  allActivities,
  currency,
  onAddActivity,
  onRenameDay,
  onArchiveDay,
  onViewActivity,
  onEditActivity,
  onDeleteActivity,
  onMoveActivity,
}) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [showArchiveDialog, setShowArchiveDialog] = useState(false)

  const totals = useMemo(
    () => calculateDayTotals(allActivities),
    [allActivities]
  )

  function handleDrop(event) {
    event.preventDefault()
    setIsDragOver(false)

    const draggedId = event.dataTransfer.getData('text/plain')

    if (draggedId) {
      onMoveActivity(draggedId, day.id, allActivities.length)
    }
  }

  function confirmArchive() {
    onArchiveDay(day.id)
    setShowArchiveDialog(false)
  }

  return (
    <>
      <section
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragOver(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsDragOver(false)
          }
        }}
        onDrop={handleDrop}
        className={`w-full min-w-[285px] rounded-2xl border p-4 transition md:w-[340px] md:shrink-0 ${
          isDragOver
            ? 'border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40'
            : 'border-stone-200 bg-[#f2f0ea] dark:border-slate-800 dark:bg-slate-900/70'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <InlineEditor
              value={day.title}
              onSave={(title) => onRenameDay(day.id, title)}
            />

            <p className="mt-2 text-xs text-stone-500 dark:text-slate-400">
              {allActivities.length} activities
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowArchiveDialog(true)}
            aria-label={`Archive ${day.title}`}
            className="rounded-lg px-2 py-1 text-xs text-stone-500 hover:bg-white dark:text-slate-400 dark:hover:bg-slate-800"
          >
            Archive
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-white p-3 dark:bg-slate-800">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Time
            </p>

            <p className="mt-1 text-sm font-bold text-stone-900 dark:text-white">
              {formatDuration(totals.duration)}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Cost
            </p>

            <p className="mt-1 text-sm font-bold text-stone-900 dark:text-white">
              {formatMoney(totals.cost, currency)}
            </p>
          </div>
        </div>

        {totals.duration > 720 && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200"
          >
            Overpacked Day — more than 12 hours scheduled.
          </p>
        )}

        <div className="mt-4 space-y-3">
          {activities.map((activity, index) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              days={days}
              index={index}
              currency={currency}
              onView={onViewActivity}
              onEdit={onEditActivity}
              onDelete={onDeleteActivity}
              onMove={onMoveActivity}
            />
          ))}

          {activities.length === 0 && (
            <p className="rounded-xl border border-dashed border-stone-300 px-3 py-6 text-center text-sm text-stone-500 dark:border-slate-700 dark:text-slate-400">
              {allActivities.length === 0
                ? 'No activities yet. Add the first one.'
                : 'No activities match the current filters.'}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onAddActivity(day.id)}
          className="mt-4 w-full rounded-xl border border-dashed border-stone-400 px-4 py-3 text-sm font-semibold text-stone-700 hover:border-emerald-700 hover:bg-white dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          + Add activity
        </button>
      </section>

      <ConfirmDialog
        open={showArchiveDialog}
        title="Archive this day?"
        message={`"${day.title}" will be moved to archived days. You can restore it later.`}
        confirmLabel="Archive day"
        onCancel={() => setShowArchiveDialog(false)}
        onConfirm={confirmArchive}
      />
    </>
  )
}
