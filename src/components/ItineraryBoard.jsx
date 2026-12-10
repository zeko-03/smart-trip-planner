
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'

import { useTrip } from '../context/useTrip'
import DayColumn from './DayColumn'
import Toolbar from './Toolbar'
import { calculateTripTotals, filterActivities } from '../utils/helpers'

const ActivityDetailModal = lazy(() => import('./ActivityDetailModal'))

function readFiltersFromURL() {
  const params = new URLSearchParams(window.location.search)

  return {
    search: params.get('q') || '',
    selectedTags: params.getAll('tag'),
  }
}

export default function ItineraryBoard({ currency }) {
  const { state, dispatch } = useTrip()

  const [filters, setFilters] = useState(readFiltersFromURL)
  const [activeModal, setActiveModal] = useState(null)
  const [selectedActivity, setSelectedActivity] = useState(null)

  const { search, selectedTags } = filters
  const trip = state.trip

  const activeDays = useMemo(
    () =>
      trip.days
        .filter((day) => !day.archived)
        .sort((a, b) => a.position - b.position),
    [trip.days]
  )

  const archivedDays = useMemo(
    () =>
      trip.days
        .filter((day) => day.archived)
        .sort((a, b) => a.position - b.position),
    [trip.days]
  )

  const activeDayIds = useMemo(
    () => new Set(activeDays.map((day) => day.id)),
    [activeDays]
  )

  const activeActivities = useMemo(
    () =>
      trip.activities.filter((activity) =>
        activeDayIds.has(activity.dayId)
      ),
    [trip.activities, activeDayIds]
  )

  const totals = useMemo(
    () => calculateTripTotals(activeActivities),
    [activeActivities]
  )

  const filteredActivities = useMemo(
    () => filterActivities(activeActivities, search, selectedTags),
    [activeActivities, search, selectedTags]
  )

  const activitiesByDay = useMemo(() => {
    const grouped = {}

    activeDays.forEach((day) => {
      grouped[day.id] = []
    })

    filteredActivities.forEach((activity) => {
      if (grouped[activity.dayId]) {
        grouped[activity.dayId].push(activity)
      }
    })

    Object.values(grouped).forEach((items) => {
      items.sort((a, b) => a.position - b.position)
    })

    return grouped
  }, [activeDays, filteredActivities])

  const allActivitiesByDay = useMemo(() => {
    const grouped = {}

    activeDays.forEach((day) => {
      grouped[day.id] = []
    })

    activeActivities.forEach((activity) => {
      if (grouped[activity.dayId]) {
        grouped[activity.dayId].push(activity)
      }
    })

    Object.values(grouped).forEach((items) => {
      items.sort((a, b) => a.position - b.position)
    })

    return grouped
  }, [activeDays, activeActivities])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    if (search) {
      params.set('q', search)
    } else {
      params.delete('q')
    }

    params.delete('tag')

    selectedTags.forEach((tag) => {
      params.append('tag', tag)
    })

    const query = params.toString()

    const newURL =
      window.location.pathname +
      (query ? `?${query}` : '') +
      window.location.hash

    window.history.replaceState({}, '', newURL)
  }, [search, selectedTags])

  useEffect(() => {
    function handlePopState() {
      setFilters(readFiltersFromURL())
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  const handleSearchChange = useCallback((value) => {
    setFilters((previous) => ({
      ...previous,
      search: value,
    }))
  }, [])

  const handleTagsChange = useCallback((tags) => {
    setFilters((previous) => ({
      ...previous,
      selectedTags: tags,
    }))
  }, [])

  const handleBudgetChange = useCallback(
    (budget) => {
      dispatch({
        type: 'SET_BUDGET',
        payload: budget,
      })
    },
    [dispatch]
  )

  const handleAddDay = useCallback(() => {
    dispatch({
      type: 'ADD_DAY',
      payload: `Day ${String(trip.days.length).padStart(2, '0')}`,
    })
  }, [dispatch, trip.days.length])

  const handleRenameDay = useCallback(
    (dayId, title) => {
      dispatch({
        type: 'RENAME_DAY',
        payload: { dayId, title },
      })
    },
    [dispatch]
  )

  const handleArchiveDay = useCallback(
    (dayId) => {
      dispatch({
        type: 'ARCHIVE_DAY',
        payload: dayId,
      })
    },
    [dispatch]
  )

  const handleRestoreDay = useCallback(
    (dayId) => {
      dispatch({
        type: 'RESTORE_DAY',
        payload: dayId,
      })
    },
    [dispatch]
  )

  const handleDeleteActivity = useCallback(
    (activityId) => {
      dispatch({
        type: 'DELETE_ACTIVITY',
        payload: activityId,
      })
    },
    [dispatch]
  )

  const handleMoveActivity = useCallback(
    (activityId, targetDayId, targetPosition) => {
      dispatch({
        type: 'MOVE_ACTIVITY',
        payload: {
          activityId,
          targetDayId,
          targetPosition,
        },
      })
    },
    [dispatch]
  )

  const handleAddActivity = useCallback((dayId) => {
    setSelectedActivity(null)
    setActiveModal({
      mode: 'create',
      dayId,
    })
  }, [])

  const handleEditActivity = useCallback((activity) => {
    setSelectedActivity(activity)
    setActiveModal({
      mode: 'edit',
      dayId: activity.dayId,
    })
  }, [])

  const handleViewActivity = useCallback((activity) => {
    setSelectedActivity(activity)
    setActiveModal({
      mode: 'view',
      dayId: activity.dayId,
    })
  }, [])

  const handleCloseModal = useCallback(() => {
    setActiveModal(null)
    setSelectedActivity(null)
  }, [])

  const handleSaveActivity = useCallback(
    (activityData) => {
      if (activeModal.mode === 'create') {
        dispatch({
          type: 'ADD_ACTIVITY',
          payload: {
            ...activityData,
            dayId: activeModal.dayId,
          },
        })
      } else {
        dispatch({
          type: 'UPDATE_ACTIVITY',
          payload: {
            activityId: selectedActivity.id,
            changes: activityData,
          },
        })
      }

      handleCloseModal()
    },
    [activeModal, dispatch, handleCloseModal, selectedActivity]
  )

  return (
    <div className="space-y-7">
      <Toolbar
        budget={trip.budget}
        totalCost={totals.cost}
        totalDuration={totals.duration}
        activityCount={totals.activityCount}
        currency={currency}
        search={search}
        onSearchChange={handleSearchChange}
        selectedTags={selectedTags}
        onTagsChange={handleTagsChange}
        onBudgetChange={handleBudgetChange}
      />

      <section aria-label="Trip itinerary" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800 dark:text-emerald-400">
              YOUR SCHEDULE
            </p>

            <h2 className="mt-1 text-xl font-bold text-stone-900 dark:text-white">
              Itinerary board
            </h2>
          </div>

          <button
            type="button"
            onClick={handleAddDay}
            className="rounded-xl bg-[#29483d] px-4 py-3 text-sm font-semibold text-white hover:bg-[#20382f]"
          >
            + Add day
          </button>
        </div>

        {activeDays.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <h3 className="font-bold text-stone-900 dark:text-white">
              Your itinerary is empty
            </h3>

            <p className="mt-2 text-sm text-stone-500 dark:text-slate-400">
              Add a day to start planning your trip.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 overflow-x-auto pb-4 md:flex-row md:items-start">
            {activeDays.map((day) => (
              <DayColumn
                key={day.id}
                day={day}
                days={activeDays}
                activities={activitiesByDay[day.id] || []}
                allActivities={allActivitiesByDay[day.id] || []}
                currency={currency}
                onAddActivity={handleAddActivity}
                onRenameDay={handleRenameDay}
                onArchiveDay={handleArchiveDay}
                onViewActivity={handleViewActivity}
                onEditActivity={handleEditActivity}
                onDeleteActivity={handleDeleteActivity}
                onMoveActivity={handleMoveActivity}
              />
            ))}
          </div>
        )}
      </section>

      {archivedDays.length > 0 && (
        <details className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <summary className="cursor-pointer text-sm font-semibold text-stone-800 dark:text-slate-200">
            Archived days ({archivedDays.length})
          </summary>

          <div className="mt-3 space-y-2">
            {archivedDays.map((day) => (
              <div
                key={day.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-3 dark:bg-slate-800"
              >
                <span className="text-sm text-stone-700 dark:text-slate-200">
                  {day.title}
                </span>

                <button
                  type="button"
                  onClick={() => handleRestoreDay(day.id)}
                  className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 dark:border-slate-600 dark:text-slate-200"
                >
                  Restore day
                </button>
              </div>
            ))}
          </div>
        </details>
      )}

      {activeModal && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40">
              <p className="rounded-xl bg-white px-5 py-4 text-sm font-semibold text-stone-800">
                Loading activity form...
              </p>
            </div>
          }
        >
          <ActivityDetailModal
            isOpen
            mode={activeModal.mode}
            activity={selectedActivity}
            onClose={handleCloseModal}
            onSave={handleSaveActivity}
          />
        </Suspense>
      )}
    </div>
  )
}
