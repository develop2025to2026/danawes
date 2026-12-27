import type { ReactNode } from 'react'
import { AlertTriangle, Loader2, RefreshCcw } from 'lucide-react'
import { cn } from '../../lib/utils'

export function LoadingState({ label }: { label?: string }) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center gap-2.5 py-10 text-sm text-ink-500" role="status">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
        <Loader2 size={18} className="animate-spin text-brand-600" aria-hidden="true" />
      </span>
      {label ?? 'Loading…'}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-xl border border-ink-200 bg-card px-6 py-12 text-center shadow-card">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50">
        <AlertTriangle size={22} className="text-amber-500" aria-hidden="true" />
      </span>
      <div>
        <p className="font-semibold text-ink-900">Something went wrong</p>
        <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-ink-500">{message}</p>
      </div>
      {onRetry && <RetryButton onRetry={onRetry} />}
    </div>
  )
}

function RetryButton({ onRetry }: { onRetry: () => void }) {
  return (
    <button
      onClick={onRetry}
      className="inline-flex h-9 items-center gap-2 rounded-lg border border-ink-200 bg-card px-4 text-sm font-semibold text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
    >
      <RefreshCcw size={14} aria-hidden="true" /> Try again
    </button>
  )
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string
  description?: string
  action?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-ink-300 bg-ink-50/60 px-6 py-12 text-center">
      {icon && (
        <span className={cn('mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-card')}>
          {icon}
        </span>
      )}
      <p className="font-semibold text-ink-800">{title}</p>
      {description && <p className="max-w-sm text-sm leading-6 text-ink-500">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
