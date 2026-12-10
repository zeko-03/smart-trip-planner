
import { memo, useState } from 'react'

import ConfirmDialog from './ConfirmDialog'
import { formatDuration, formatMoney } from '../utils/helpers'

function ActivityCard({
  activity,
  days,
  index,
  currency,
  onView,
  onEdit,
  onDelete,
  onMove,
}) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  function handleDragStart(event) {
    event.dataTransfer.setData('text/plain', activity.id)
    event.dataTransfer.effectAllowed = 'move'
  }

  function handleDrop(event) {
    event.preventDefault()
    event.stopPropagation()

    const draggedId = event.dataTransfer.getData('text/plain')

    if (draggedId && draggedId !== activity.id) {
      onMove(draggedId, activity.dayId, activity.position)
    }
  }

  function handleMoveToDay(event) {
    const targetDayId = event.target.value

    if (targetDayId !== activity.dayId) {
      onMove(activity.id, targetDayId, 999999)
    }
  }

  function confirmDelete() {
    onDelete(activity.id)
    setShowDeleteDialog(false)
  }

  return (
    <>
      <article
        draggable
        onDragStart={handleDragStart}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        className="group rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="break-words font-bold text-stone-900 dark:text-white">
              {activity.title}
            </h3>

            <p className="mt-2 line-clamp-2 text-sm leading-5 text-stone-500 dark:text-slate-400">
              {activity.notes || 'No description added.'}
            </p>
          </div>

          <span className="shrink-0 cursor-grab rounded-lg bg-stone-100 px-2 py-1 text-xs text-stone-500 dark:bg-slate-800 dark:text-slate-300">
            Drag
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {activity.categoryTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#e9f0eb] px-2.5 py-1 text-[11px] font-semibold text-[#29483d] dark:bg-emerald-950 dark:text-emerald-300"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-stone-100 pt-3 dark:border-slate-800">
          <div>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">
              Duration
            </p>
            <p className="mt-1 text-sm font-semibold text-stone-800 dark:text-slate-200">
              {formatDuration(activity.duration)}
            </p>
          </div>

          <div>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">
              Estimated cost
            </p>
            <p className="mt-1 text-sm font-semibold text-stone-800 dark:text-slate-200">
              {formatMoney(activity.cost, currency)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onView(activity)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Details
          </button>

          <button
            type="button"
            onClick={() => onEdit(activity)}
            className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() => setShowDeleteDialog(true)}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
          >
            Delete
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(activity.id, activity.dayId, activity.position - 1)}
            aria-label={`Move ${activity.title} up`}
            className="rounded-lg border border-stone-300 px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
          >
            Move up
          </button>

          <button
            type="button"
            disabled={index === days.length - 1}
            onClick={() => onMove(activity.id, activity.dayId, activity.position + 2)}
            aria-label={`Move ${activity.title} down`}
            className="rounded-lg border border-stone-300 px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
          >
            Move down
          </button>

          <label className="sr-only" htmlFor={`move-${activity.id}`}>
            Move activity to another day
          </label>

          <select
            id={`move-${activity.id}`}
            value={activity.dayId}
            onChange={handleMoveToDay}
            className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-2 py-2 text-xs text-stone-700 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {days.map((day) => (
              <option key={day.id} value={day.id}>
                Move to {day.title}
              </option>
            ))}
          </select>
        </div>
      </article>

      <ConfirmDialog
        open={showDeleteDialog}
        title="Delete activity?"
        message={`Are you sure you want to delete "${activity.title}"? This action can be undone using Undo.`}
        confirmLabel="Delete"
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={confirmDelete}
      />
    </>
  )
}

export default memo(ActivityCard)
