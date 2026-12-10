
import { useEffect, useRef } from 'react'

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null)

  useEffect(() => {
    if (!open) {
      return
    }

    const previousFocus = document.activeElement
    const dialog = dialogRef.current

    const focusableElements = dialog?.querySelectorAll(
      'button:not([disabled])'
    )

    focusableElements?.[0]?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCancel()
      }

      if (event.key === 'Tab') {
        const buttons = dialog?.querySelectorAll(
          'button:not([disabled])'
        )

        if (!buttons || buttons.length === 0) {
          return
        }

        const firstButton = buttons[0]
        const lastButton = buttons[buttons.length - 1]

        if (event.shiftKey && document.activeElement === firstButton) {
          event.preventDefault()
          lastButton.focus()
        } else if (
          !event.shiftKey &&
          document.activeElement === lastButton
        ) {
          event.preventDefault()
          firstButton.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus()
      }
    }
  }, [open, onCancel])

  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/50 p-4">
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
      >
        <h2
          id="confirm-title"
          className="text-lg font-bold text-stone-900 dark:text-white"
        >
          {title}
        </h2>

        <p
          id="confirm-message"
          className="mt-2 text-sm leading-6 text-stone-600 dark:text-slate-300"
        >
          {message}
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
