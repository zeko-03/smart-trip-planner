
import { useEffect, useState } from 'react'

import Header from './components/Header'
import ItineraryBoard from './components/ItineraryBoard'
import { useTrip } from './context/useTrip'

export default function App() {
  const { state } = useTrip()

  const [currency, setCurrency] = useState(
    () => localStorage.getItem('milepost-currency') || 'EGP'
  )

  const [theme, setTheme] = useState(
    () => localStorage.getItem('milepost-theme') || 'light'
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('milepost-theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('milepost-currency', currency)
  }, [currency])

  function toggleTheme() {
    setTheme((previous) => (previous === 'light' ? 'dark' : 'light'))
  }

  if (!state.isHydrated) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#fbfaf7] dark:bg-slate-950">
        <p className="text-sm font-semibold text-stone-600 dark:text-slate-300">
          Loading your trip...
        </p>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-stone-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        trip={state.trip}
        currency={currency}
        onCurrencyChange={setCurrency}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto max-w-7xl px-5 py-7">
        <ItineraryBoard currency={currency} />
      </main>

      <footer className="border-t border-stone-200 px-5 py-5 text-center text-xs text-stone-500 dark:border-slate-800 dark:text-slate-400">
        MILEPOST — Smart Trip & Itinerary Planner
      </footer>
    </div>
  )
}