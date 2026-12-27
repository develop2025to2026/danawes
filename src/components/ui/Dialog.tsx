import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  wide?: boolean
}

/**
 * Accessible modal dialog. Closes on Escape and overlay click.
 *
 * Focus rules: the panel is focused ONCE when the dialog opens. The
 * Escape handler holds `onClose` in a ref so the effect does not depend
 * on its identity — otherwise every parent re-render (e.g. each
 * keystroke in a form field) re-focused the panel and stole focus from
 * the input being typed in.
 */
export function Dialog({ open, onClose, title, children, wide }: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)
    panelRef.current?.focus()
    return () => document.removeEventListener('keydown', onKey)
    // Deliberately keyed on `open` only — see focus rules above.
  }, [open])

  if (!open) return null

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:items-center sm:p-6',
      )}
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'max-h-[88vh] w-full overflow-y-auto rounded-t-3xl border border-violet-100 bg-white shadow-[0_24px_80px_rgba(30,41,59,0.2)] outline-none sm:rounded-2xl',
          wide ? 'max-w-2xl' : 'max-w-lg',
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-violet-100 bg-white/95 px-5 py-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-8 w-1 shrink-0 rounded-full bg-gradient-to-b from-violet-500 to-indigo-500" />
            <h2 className="truncate text-base font-bold tracking-tight text-slate-900">
              {title}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="shrink-0 rounded-xl border border-violet-100 bg-white p-2 text-slate-400 transition-all duration-200 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 active:scale-95"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-6 sm:py-6">
          {children}
        </div>
      </div>
    </div>
  )
}