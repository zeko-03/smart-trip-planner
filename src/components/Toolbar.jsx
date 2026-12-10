
import { useEffect, useState } from 'react'

import { CATEGORY_TAGS, formatDuration, formatMoney } from '../utils/helpers'

export default function Toolbar({
  budget,
  totalCost,
  totalDuration,
  activityCount,
  currency,
  search,
  onSearchChange,
  selectedTags,
  onTagsChange,
  onBudgetChange,
}) {
  const [budgetDraft, setBudgetDraft] = useState(String(budget))

  useEffect(() => {
    setBudgetDraft(String(budget))
  }, [budget])

  function toggleTag(tag) {
    if (selectedTags.includes(tag)) {
      onTagsChange(selectedTags.filter((item) => item !== tag))
    } else {
      onTagsChange([...selectedTags, tag])
    }
  }

  function handleBudgetSubmit(event) {
    event.preventDefault()

    const newBudget = Number(budgetDraft)

    if (!Number.isFinite(newBudget) || newBudget <= 0) {
      return
    }

    onBudgetChange(newBudget)
  }

  const spendingPercentage =
    budget > 0 ? Math.min((totalCost / budget) * 100, 100) : 0

  return (
    <section className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Planned activities
          </p>

          <p className="mt-2 text-2xl font-bold text-stone-900 dark:text-white">
            {activityCount}
          </p>

          <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
            Across all active days
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Scheduled time
          </p>

          <p className="mt-2 text-2xl font-bold text-stone-900 dark:text-white">
            {formatDuration(totalDuration)}
          </p>

          <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
            Total planned duration
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
            Estimated spending
          </p>

          <p className="mt-2 text-2xl font-bold text-stone-900 dark:text-white">
            {formatMoney(totalCost, currency)}
          </p>

          <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
            Current trip estimate
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-stone-900 dark:text-white">
              Trip budget
            </p>

            <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
              {formatMoney(totalCost, currency)} spent out of{' '}
              {formatMoney(budget, currency)}
            </p>
          </div>

          <form onSubmit={handleBudgetSubmit} className="flex gap-2">
            <label className="sr-only" htmlFor="trip-budget">
              Trip budget
            </label>

            <input
              id="trip-budget"
              type="number"
              min="1"
              step="0.01"
              value={budgetDraft}
              onChange={(event) => setBudgetDraft(event.target.value)}
              className="w-32 rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <button
              type="submit"
              className="rounded-lg bg-[#29483d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#20382f]"
            >
              Update
            </button>
          </form>
        </div>

        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-stone-100 dark:bg-slate-800"
          role="progressbar"
          aria-label="Trip budget usage"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(spendingPercentage)}
        >
          <div
            className="h-full rounded-full bg-emerald-700 transition-all"
            style={{ width: `${spendingPercentage}%` }}
          />
        </div>

        <p
          className="mt-2 text-xs text-stone-500 dark:text-slate-400"
          aria-live="polite"
        >
          {totalCost > budget
            ? 'Your planned spending is over budget.'
            : `${Math.round(spendingPercentage)}% of your budget is planned.`}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <label
            htmlFor="activity-search"
            className="mb-2 block text-sm font-semibold text-stone-800 dark:text-slate-200"
          >
            Search activities
          </label>

          <input
            id="activity-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by title or description..."
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold text-stone-800 dark:text-slate-200">
            Filter by category
          </p>

          <div className="flex flex-wrap gap-2">
            {CATEGORY_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag)

              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-emerald-800 bg-emerald-800 text-white'
                      : 'border-stone-300 bg-white text-stone-600 hover:border-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {tag}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
