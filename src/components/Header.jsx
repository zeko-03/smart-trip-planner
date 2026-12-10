
export default function Header({
  trip,
  currency,
  onCurrencyChange,
  theme,
  onToggleTheme,
}) {
  return (
    <header className="border-b border-stone-200 bg-[#fbfaf7] dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#29483d] text-xl font-bold text-white">
            M
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              MILEPOST / TRIP PLANNER
            </p>

            <h1 className="mt-1 text-xl font-bold text-stone-900 dark:text-white">
              {trip.title}
            </h1>

            <p className="text-sm text-stone-500 dark:text-slate-400">
              {trip.destination}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="display-currency">
            Display currency
          </label>

          <select
            id="display-currency"
            value={currency}
            onChange={(event) => onCurrencyChange(event.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-700 outline-none focus:border-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="EGP">L.E.</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </div>
    </header>
  )
}
