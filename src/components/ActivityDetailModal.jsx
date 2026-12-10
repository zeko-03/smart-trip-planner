
import { useEffect, useRef, useState } from 'react'

import { CATEGORY_TAGS } from '../utils/helpers'
import { validateActivity } from '../utils/validators'

const emptyActivity = {
  title: '',
  notes: '',
  duration: 60,
  cost: 0,
  categoryTags: ['Sightseeing'],
}

export default function ActivityDetailModal({
  mode,
  activity,
  isOpen,
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState(emptyActivity)
  const [errors, setErrors] = useState({})
  const dialogRef = useRef(null)

  const isViewMode = mode === 'view'

  useEffect(() => {
    if (!isOpen) {
      return
    }

    if (activity) {
      setFormData({
        title: activity.title,
        notes: activity.notes,
        duration: activity.duration,
        cost: activity.cost,
        categoryTags: [...activity.categoryTags],
      })
    } else {
      setFormData(emptyActivity)
    }

    setErrors({})
  }, [activity, isOpen])

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const previousFocus = document.activeElement
    const dialog = dialogRef.current

    const getFocusableElements = () =>
      dialog?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled])'
      )

    const focusableElements = getFocusableElements()

    focusableElements?.[0]?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }

      if (event.key === 'Tab') {
        const elements = getFocusableElements()

        if (!elements || elements.length === 0) {
          return
        }

        const firstElement = elements[0]
        const lastElement = elements[elements.length - 1]

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault()
          lastElement.focus()
        } else if (
          !event.shiftKey &&
          document.activeElement === lastElement
        ) {
          event.preventDefault()
          firstElement.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus()
      }
    }
  }, [isOpen, onClose])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleCategoryChange(category) {
    setFormData((previous) => {
      const exists = previous.categoryTags.includes(category)

      const categoryTags = exists
        ? previous.categoryTags.filter((tag) => tag !== category)
        : [...previous.categoryTags, category]

      return {
        ...previous,
        categoryTags,
      }
    })
  }

  function handleSubmit(event) {
    event.preventDefault()

    const newErrors = validateActivity(formData)
    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) {
      return
    }

    onSave({
      ...formData,
      duration: Number(formData.duration),
      cost: Number(formData.cost),
    })
  }

  if (!isOpen) {
    return null
  }

  const modalTitle =
    mode === 'create'
      ? 'Add activity'
      : mode === 'edit'
        ? 'Edit activity'
        : 'Activity details'

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/50 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-modal-title"
        className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2
            id="activity-modal-title"
            className="text-xl font-bold text-stone-900 dark:text-white"
          >
            {modalTitle}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close activity dialog"
            className="rounded-lg px-3 py-2 text-stone-500 hover:bg-stone-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="activity-title"
              className="mb-1 block text-sm font-semibold text-stone-700 dark:text-slate-200"
            >
              Activity title
            </label>

            <input
              id="activity-title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              readOnly={isViewMode}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700 read-only:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:read-only:bg-slate-800"
            />

            {errors.title && (
              <p id="title-error" className="mt-1 text-xs text-red-600">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="activity-notes"
              className="mb-1 block text-sm font-semibold text-stone-700 dark:text-slate-200"
            >
              Notes / Description
            </label>

            <textarea
              id="activity-notes"
              name="notes"
              rows="3"
              value={formData.notes}
              onChange={handleChange}
              readOnly={isViewMode}
              className="w-full resize-y rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700 read-only:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:read-only:bg-slate-800"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="activity-duration"
                className="mb-1 block text-sm font-semibold text-stone-700 dark:text-slate-200"
              >
                Duration (minutes)
              </label>

              <input
                id="activity-duration"
                name="duration"
                type="number"
                min="1"
                value={formData.duration}
                onChange={handleChange}
                readOnly={isViewMode}
                aria-invalid={Boolean(errors.duration)}
                aria-describedby={
                  errors.duration ? 'duration-error' : undefined
                }
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700 read-only:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:read-only:bg-slate-800"
              />

              {errors.duration && (
                <p id="duration-error" className="mt-1 text-xs text-red-600">
                  {errors.duration}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="activity-cost"
                className="mb-1 block text-sm font-semibold text-stone-700 dark:text-slate-200"
              >
                Estimated cost (EGP)
              </label>

              <input
                id="activity-cost"
                name="cost"
                type="number"
                min="0"
                step="0.01"
                value={formData.cost}
                onChange={handleChange}
                readOnly={isViewMode}
                aria-invalid={Boolean(errors.cost)}
                aria-describedby={errors.cost ? 'cost-error' : undefined}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700 read-only:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:read-only:bg-slate-800"
              />

              {errors.cost && (
                <p id="cost-error" className="mt-1 text-xs text-red-600">
                  {errors.cost}
                </p>
              )}
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-stone-700 dark:text-slate-200">
              Category tags
            </legend>

            <div className="flex flex-wrap gap-2">
              {CATEGORY_TAGS.map((category) => (
                <label
                  key={category}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                    formData.categoryTags.includes(category)
                      ? 'border-emerald-800 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                      : 'border-stone-300 text-stone-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.categoryTags.includes(category)}
                    disabled={isViewMode}
                    onChange={() => handleCategoryChange(category)}
                  />

                  {category}
                </label>
              ))}
            </div>

            {errors.categoryTags && (
              <p className="mt-1 text-xs text-red-600">
                {errors.categoryTags}
              </p>
            )}
          </fieldset>

          <div className="flex justify-end gap-2 border-t border-stone-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 dark:border-slate-700 dark:text-white"
            >
              {isViewMode ? 'Close' : 'Cancel'}
            </button>

            {!isViewMode && (
              <button
                type="submit"
                className="rounded-xl bg-[#29483d] px-5 py-2 text-sm font-semibold text-white hover:bg-[#20382f]"
              >
                Save activity
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
