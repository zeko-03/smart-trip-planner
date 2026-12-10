
export const CATEGORY_TAGS = [
  'Transit',
  'Food',
  'Sightseeing',
  'Hotel',
]

export const CURRENCIES = {
  EGP: {
    label: 'L.E.',
    rate: 1,
  },
  USD: {
    label: 'USD',
    rate: 0.02,
  },
  EUR: {
    label: 'EUR',
    rate: 0.0185,
  },
}

export function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours === 0) {
    return `${minutes} min`
  }

  if (minutes === 0) {
    return `${hours}h`
  }

  return `${hours}h ${minutes}m`
}

export function formatMoney(amount, currency = 'EGP') {
  const selectedCurrency = CURRENCIES[currency] || CURRENCIES.EGP
  const convertedAmount = Number(amount || 0) * selectedCurrency.rate

  const formattedAmount = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(convertedAmount)

  return `${formattedAmount} ${selectedCurrency.label}`
}

export function calculateDayTotals(activities) {
  return activities.reduce(
    (totals, activity) => {
      totals.duration += Number(activity.duration) || 0
      totals.cost += Number(activity.cost) || 0

      return totals
    },
    {
      duration: 0,
      cost: 0,
    }
  )
}

export function calculateTripTotals(activities) {
  return {
    ...calculateDayTotals(activities),
    activityCount: activities.length,
  }
}

export function filterActivities(activities, search, selectedTags) {
  const searchText = search.trim().toLowerCase()

  return activities.filter((activity) => {
    const matchesSearch =
      searchText === '' ||
      activity.title.toLowerCase().includes(searchText) ||
      activity.notes.toLowerCase().includes(searchText)

    const matchesTags =
      selectedTags.length === 0 ||
      selectedTags.some((tag) => activity.categoryTags.includes(tag))

    return matchesSearch && matchesTags
  })
}
