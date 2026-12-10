
export function validateActivity(activity) {
  const errors = {}

  if (!activity.title.trim()) {
    errors.title = 'Activity title is required.'
  }

  const duration = Number(activity.duration)

  if (!Number.isFinite(duration) || duration <= 0) {
    errors.duration = 'Duration must be greater than zero.'
  }

  const cost = Number(activity.cost)

  if (!Number.isFinite(cost) || cost < 0) {
    errors.cost = 'Cost cannot be negative.'
  }

  if (
    !Array.isArray(activity.categoryTags) ||
    activity.categoryTags.length === 0
  ) {
    errors.categoryTags = 'Choose at least one category.'
  }

  return errors
}

export function validateDayTitle(title) {
  return String(title).trim().length > 0
}
