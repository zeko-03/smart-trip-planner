
const STORAGE_KEY = 'milepost-trip-data'

export function loadTripData() {
  try {
    const savedData = window.localStorage.getItem(STORAGE_KEY)

    if (!savedData) {
      return null
    }

    return JSON.parse(savedData)
  } catch (error) {
    console.error('Could not load trip data:', error)
    return null
  }
}

export function saveTripData(data) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    )

    return true
  } catch (error) {
    console.error('Could not save trip data:', error)
    return false
  }
}
