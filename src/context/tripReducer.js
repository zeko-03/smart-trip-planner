
const MAX_HISTORY = 50

function createId() {
  return crypto.randomUUID()
}

function createInitialTrip() {
  const now = new Date().toISOString()

  const ideasDayId = createId()
  const arrivalDayId = createId()
  const exploreDayId = createId()

  return {
    id: createId(),
    title: 'Coastal Escape',
    destination: 'Alexandria, Egypt',
    budget: 20000,
    baseCurrency: 'EGP',
    version: 1,
    lastModifiedAt: now,

    days: [
      {
        id: ideasDayId,
        title: 'Unscheduled Ideas',
        position: 0,
        archived: false,
        version: 1,
        lastModifiedAt: now,
      },
      {
        id: arrivalDayId,
        title: 'Day 01 - Arrival',
        position: 1,
        archived: false,
        version: 1,
        lastModifiedAt: now,
      },
      {
        id: exploreDayId,
        title: 'Day 02 - Explore',
        position: 2,
        archived: false,
        version: 1,
        lastModifiedAt: now,
      },
    ],

    activities: [
      {
        id: createId(),
        dayId: arrivalDayId,
        title: 'Airport transfer',
        notes: 'Travel from the airport to the hotel.',
        duration: 45,
        cost: 350,
        categoryTags: ['Transit'],
        position: 0,
        version: 1,
        lastModifiedAt: now,
      },
      {
        id: createId(),
        dayId: arrivalDayId,
        title: 'Hotel check-in',
        notes: 'Check in and get ready for the day.',
        duration: 30,
        cost: 0,
        categoryTags: ['Hotel'],
        position: 1,
        version: 1,
        lastModifiedAt: now,
      },
      {
        id: createId(),
        dayId: exploreDayId,
        title: 'Bibliotheca Alexandria',
        notes: 'Visit the library and explore its exhibitions.',
        duration: 120,
        cost: 100,
        categoryTags: ['Sightseeing'],
        position: 0,
        version: 1,
        lastModifiedAt: now,
      },
      {
        id: createId(),
        dayId: exploreDayId,
        title: 'Dinner by the sea',
        notes: 'Have dinner at a local restaurant.',
        duration: 90,
        cost: 650,
        categoryTags: ['Food'],
        position: 1,
        version: 1,
        lastModifiedAt: now,
      },
    ],
  }
}

export function createInitialState() {
  return {
    trip: createInitialTrip(),
    past: [],
    future: [],
    pendingMutations: [],
    isHydrated: false,
    isOnline: navigator.onLine,
    lastSyncedAt: null,
  }
}

function saveTripChange(state, updatedTrip) {
  return {
    ...state,
    trip: updatedTrip,
    past: [...state.past, state.trip].slice(-MAX_HISTORY),
    future: [],
  }
}

function touchTrip(trip, changes) {
  const now = new Date().toISOString()

  return {
    ...trip,
    ...changes,
    version: trip.version + 1,
    lastModifiedAt: now,
  }
}

function touchDay(day, now) {
  return {
    ...day,
    version: day.version + 1,
    lastModifiedAt: now,
  }
}

function updateDaysMetadata(days, dayIds, now) {
  return days.map((day) => {
    if (dayIds.includes(day.id)) {
      return touchDay(day, now)
    }

    return day
  })
}

function toNumber(value) {
  const number = Number(value)

  if (!Number.isFinite(number)) {
    return 0
  }

  return Math.max(0, number)
}

function cleanTags(tags) {
  if (!Array.isArray(tags)) {
    return []
  }

  return tags.map((tag) => String(tag).trim()).filter(Boolean)
}

function moveActivityInTrip(trip, activityId, targetDayId, targetPosition) {
  const activity = trip.activities.find((item) => item.id === activityId)

  const targetDay = trip.days.find(
    (day) => day.id === targetDayId && !day.archived
  )

  if (!activity || !targetDay) {
    return null
  }

  const sourceDayId = activity.dayId
  const affectedDayIds = [...new Set([sourceDayId, targetDayId])]
  const groupedActivities = {}
  const now = new Date().toISOString()

  affectedDayIds.forEach((dayId) => {
    groupedActivities[dayId] = trip.activities
      .filter(
        (item) => item.dayId === dayId && item.id !== activityId
      )
      .sort((a, b) => a.position - b.position)
  })

  const targetActivities = groupedActivities[targetDayId]

    let requestedPosition = Number.isInteger(targetPosition)
        ? targetPosition
        : targetActivities.length

    if (
        sourceDayId === targetDayId &&
        activity.position < requestedPosition
    ) {
        requestedPosition -= 1
    }

    const newPosition = Math.max(
        0,
        Math.min(requestedPosition, targetActivities.length)
    )

  targetActivities.splice(newPosition, 0, {
    ...activity,
    dayId: targetDayId,
    position: newPosition,
    version: activity.version + 1,
    lastModifiedAt: now,
  })

  const updatedActivities = trip.activities.filter(
    (item) => !affectedDayIds.includes(item.dayId)
  )

  affectedDayIds.forEach((dayId) => {
    groupedActivities[dayId].forEach((item, index) => {
      if (item.id === activityId) {
        updatedActivities.push({
          ...item,
          position: index,
        })
      } else if (item.position !== index) {
        updatedActivities.push({
          ...item,
          position: index,
          version: item.version + 1,
          lastModifiedAt: now,
        })
      } else {
        updatedActivities.push(item)
      }
    })
  })

  return {
    ...trip,
    days: updateDaysMetadata(trip.days, affectedDayIds, now),
    activities: updatedActivities,
    version: trip.version + 1,
    lastModifiedAt: now,
  }
}

export function tripReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE_TRIP': {
      const savedTrip = action.payload?.trip

      const validTrip =
        savedTrip &&
        Array.isArray(savedTrip.days) &&
        Array.isArray(savedTrip.activities)

      return {
        ...state,
        trip: validTrip ? savedTrip : state.trip,
        pendingMutations: Array.isArray(action.payload?.pendingMutations)
          ? action.payload.pendingMutations
          : [],
        isHydrated: true,
      }
    }

    case 'UPDATE_TRIP_DETAILS': {
      const { title, destination } = action.payload

      return saveTripChange(
        state,
        touchTrip(state.trip, {
          title: title.trim(),
          destination: destination.trim(),
        })
      )
    }

    case 'SET_BUDGET': {
      return saveTripChange(
        state,
        touchTrip(state.trip, {
          budget: toNumber(action.payload),
        })
      )
    }

    case 'ADD_DAY': {
      const now = new Date().toISOString()
      const title = String(action.payload).trim() || 'New Day'

      const newDay = {
        id: createId(),
        title,
        position: state.trip.days.length,
        archived: false,
        version: 1,
        lastModifiedAt: now,
      }

      return saveTripChange(
        state,
        touchTrip(state.trip, {
          days: [...state.trip.days, newDay],
        })
      )
    }

    case 'RENAME_DAY': {
      const { dayId, title } = action.payload
      const newTitle = title.trim()

      if (!newTitle) {
        return state
      }

      const dayExists = state.trip.days.some((day) => day.id === dayId)

      if (!dayExists) {
        return state
      }

      const now = new Date().toISOString()

      const updatedDays = state.trip.days.map((day) => {
        if (day.id === dayId) {
          return {
            ...day,
            title: newTitle,
            version: day.version + 1,
            lastModifiedAt: now,
          }
        }

        return day
      })

      return saveTripChange(
        state,
        touchTrip(state.trip, { days: updatedDays })
      )
    }

    case 'ARCHIVE_DAY':
    case 'RESTORE_DAY': {
      const dayId = action.payload

      const dayExists = state.trip.days.some((day) => day.id === dayId)

      if (!dayExists) {
        return state
      }

      const archived = action.type === 'ARCHIVE_DAY'
      const now = new Date().toISOString()

      const updatedDays = state.trip.days.map((day) => {
        if (day.id === dayId && day.archived !== archived) {
          return {
            ...day,
            archived,
            version: day.version + 1,
            lastModifiedAt: now,
          }
        }

        return day
      })

      return saveTripChange(
        state,
        touchTrip(state.trip, { days: updatedDays })
      )
    }

    case 'ADD_ACTIVITY': {
      const data = action.payload

      const day = state.trip.days.find(
        (item) => item.id === data.dayId && !item.archived
      )

      if (!day) {
        return state
      }

      const now = new Date().toISOString()

      const dayActivities = state.trip.activities.filter(
        (item) => item.dayId === data.dayId
      )

      const newActivity = {
        id: createId(),
        dayId: data.dayId,
        title: String(data.title).trim(),
        notes: String(data.notes || ''),
        duration: toNumber(data.duration),
        cost: toNumber(data.cost),
        categoryTags: cleanTags(data.categoryTags),
        position: dayActivities.length,
        version: 1,
        lastModifiedAt: now,
      }

      const updatedDays = updateDaysMetadata(
        state.trip.days,
        [data.dayId],
        now
      )

      return saveTripChange(
        state,
        touchTrip(state.trip, {
          days: updatedDays,
          activities: [...state.trip.activities, newActivity],
        })
      )
    }

    case 'UPDATE_ACTIVITY': {
      const { activityId, changes } = action.payload

      const activityExists = state.trip.activities.some(
        (item) => item.id === activityId
      )

      if (!activityExists) {
        return state
      }

      const now = new Date().toISOString()

      const updatedActivities = state.trip.activities.map((item) => {
        if (item.id !== activityId) {
          return item
        }

        return {
          ...item,
          ...(changes.title !== undefined && {
            title: String(changes.title).trim(),
          }),
          ...(changes.notes !== undefined && {
            notes: String(changes.notes),
          }),
          ...(changes.duration !== undefined && {
            duration: toNumber(changes.duration),
          }),
          ...(changes.cost !== undefined && {
            cost: toNumber(changes.cost),
          }),
          ...(changes.categoryTags !== undefined && {
            categoryTags: cleanTags(changes.categoryTags),
          }),
          version: item.version + 1,
          lastModifiedAt: now,
        }
      })

      const updatedActivity = updatedActivities.find(
        (item) => item.id === activityId
      )

      const updatedDays = updateDaysMetadata(
        state.trip.days,
        [updatedActivity.dayId],
        now
      )

      return saveTripChange(
        state,
        touchTrip(state.trip, {
          days: updatedDays,
          activities: updatedActivities,
        })
      )
    }

    case 'DELETE_ACTIVITY': {
      const activity = state.trip.activities.find(
        (item) => item.id === action.payload
      )

      if (!activity) {
        return state
      }

      const now = new Date().toISOString()

      const updatedActivities = state.trip.activities.filter(
        (item) => item.id !== action.payload
      )

      const updatedDays = updateDaysMetadata(
        state.trip.days,
        [activity.dayId],
        now
      )

      return saveTripChange(
        state,
        touchTrip(state.trip, {
          days: updatedDays,
          activities: updatedActivities,
        })
      )
    }

    case 'MOVE_ACTIVITY': {
      const { activityId, targetDayId, targetPosition } = action.payload

      const updatedTrip = moveActivityInTrip(
        state.trip,
        activityId,
        targetDayId,
        targetPosition
      )

      if (!updatedTrip) {
        return state
      }

      return saveTripChange(state, updatedTrip)
    }

    case 'UNDO': {
      if (state.past.length === 0) {
        return state
      }

      const previousTrip = state.past[state.past.length - 1]

      return {
        ...state,
        trip: previousTrip,
        past: state.past.slice(0, -1),
        future: [state.trip, ...state.future],
      }
    }

    case 'REDO': {
      if (state.future.length === 0) {
        return state
      }

      const nextTrip = state.future[0]

      return {
        ...state,
        trip: nextTrip,
        past: [...state.past, state.trip].slice(-MAX_HISTORY),
        future: state.future.slice(1),
      }
    }

    case 'SET_ONLINE_STATUS': {
      return {
        ...state,
        isOnline: action.payload,
      }
    }

    case 'ADD_PENDING_MUTATION': {
      return {
        ...state,
        pendingMutations: [...state.pendingMutations, action.payload],
      }
    }

    case 'REMOVE_PENDING_MUTATION': {
      return {
        ...state,
        pendingMutations: state.pendingMutations.filter(
          (item) => item.id !== action.payload
        ),
      }
    }

    case 'CLEAR_PENDING_MUTATIONS': {
      return {
        ...state,
        pendingMutations: [],
      }
    }

    case 'SET_LAST_SYNCED': {
      return {
        ...state,
        lastSyncedAt: action.payload,
      }
    }

    default:
      return state
  }
}
