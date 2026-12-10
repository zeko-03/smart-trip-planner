import { useEffect, useReducer } from 'react'

import TripContext from './TripContext'
import { createInitialState, tripReducer } from './tripReducer'
import { loadTripData, saveTripData } from '../services/storage'


export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(
    tripReducer,
    undefined,
    createInitialState
  )

  useEffect(() => {
    const savedData = loadTripData()

    dispatch({
      type: 'HYDRATE_TRIP',
      payload: savedData,
    })
  }, [])

  useEffect(() => {
    if (!state.isHydrated) {
      return
    }

    saveTripData({
      trip: state.trip,
      pendingMutations: state.pendingMutations,
    })
  }, [state.trip, state.pendingMutations, state.isHydrated])

  return (
    <TripContext.Provider value={{ state, dispatch }}>
      {children}
    </TripContext.Provider>
  )
}

