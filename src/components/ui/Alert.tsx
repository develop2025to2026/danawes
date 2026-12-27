
import type { ReactNode } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
} from 'lucide-react'

export function Alert({
  kind,
  children,
}: {
  kind: 'error' | 'success' | 'info'
  children: ReactNode
}) {
  const styles = {
    error: {
      box: 'border-rose-200 bg-rose-50/80 text-rose-700',
      icon: 'bg-white text-rose-600',
      Icon: AlertCircle,
    },
    success: {
      box: 'border-emerald-200 bg-emerald-50/80 text-emerald-700',
      icon: 'bg-white text-emerald-600',
      Icon: CheckCircle2,
    },
    info: {
      box: 'border-violet-200 bg-violet-50/80 text-violet-800',
      icon: 'bg-white text-violet-600',
      Icon: Info,
    },
  }[kind]

  const { Icon } = styles

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-2xl border px-4 py-4 text-sm leading-6 shadow-[0_3px_12px_rgba(30,41,59,0.025)] ${styles.box}`}
    >
      <span
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-sm ${styles.icon}`}
      >
        <Icon size={17} aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        {children}
      </div>
    </div>
  )
}

export function Spinner({ label }: { label?: string }) {
  return (
    <span
      className="inline-flex items-center gap-2.5 rounded-xl border border-violet-100 bg-violet-50/70 px-3.5 py-2.5 text-sm font-medium text-violet-700"
      role="status"
    >
      <Loader2
        size={17}
        className="animate-spin text-violet-600"
        aria-hidden="true"
      />

      {label ?? 'Loading…'}
    </span>
  )
}
