
import { useEffect, useRef, useState } from 'react'

export default function InlineEditor({ value, onSave }) {
  const [isEditing, setIsEditing] = useState(false)
  const [text, setText] = useState(value)
  const inputRef = useRef(null)

  useEffect(() => {
    setText(value)
  }, [value])

  

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus()
    }
  }, [isEditing])

  function handleSubmit(event) {
    event.preventDefault()

    const newValue = text.trim()

    if (newValue) {
      onSave(newValue)
      setIsEditing(false)
    }
  }

  function handleCancel() {
    setText(value)
    setIsEditing(false)
  }

  if (!isEditing) {
    return (
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="break-words text-lg font-bold text-stone-900 dark:text-white">
          {value}
        </h2>

        <button
          type="button"
          onClick={() => setIsEditing(true)}
          aria-label={`Rename ${value}`}
          className="rounded-lg px-2 py-1 text-xs text-stone-500 hover:bg-stone-100 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          Edit
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-w-0 gap-2">
      <label className="sr-only" htmlFor="day-title-edit">
        Day title
      </label>

      <input
        id="day-title-edit"
        ref={inputRef}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="min-w-0 flex-1 rounded-lg border border-stone-300 px-2 py-1 text-sm outline-none focus:border-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
      />

      <button
        type="submit"
        className="rounded-lg bg-emerald-800 px-3 py-1 text-xs font-semibold text-white"
      >
        Save
      </button>

      <button
        type="button"
        onClick={handleCancel}
        className="rounded-lg border border-stone-300 px-3 py-1 text-xs dark:border-slate-700 dark:text-white"
      >
        Cancel
      </button>
    </form>
  )
}
