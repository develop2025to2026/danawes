
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export interface BadgeProps {
  status: 'pending' | 'approved' | 'rejected' | 'reviewed' | 'active' | 'removed' | string
  children?: ReactNode
}

const styles: Record<string, { chip: string; dot: string }> = {
  pending: {
    chip: 'border-amber-200 bg-amber-50 text-amber-700',
    dot: 'bg-amber-400',
  },
  approved: {
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  reviewed: {
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  rejected: {
    chip: 'border-rose-200 bg-rose-50 text-rose-700',
    dot: 'bg-rose-500',
  },
  active: {
    chip: 'border-violet-200 bg-violet-50 text-violet-700',
    dot: 'bg-violet-500',
  },
  removed: {
    chip: 'border-ink-200 bg-ink-50 text-ink-500',
    dot: 'bg-ink-400',
  },
}

const neutral: { chip: string; dot: string } = {
  chip: 'border-violet-100 bg-[#FAF9FF] text-ink-600',
  dot: 'bg-violet-400',
}

const LABELS: Record<string, string> = {
  inactive: 'inactive',
  hidden: 'hidden',
  visible: 'visible',
}

export function StatusBadge({ status, children }: BadgeProps) {
  const s = styles[status] ?? neutral

  const label =
    children ?? LABELS[status] ?? status.replace(/_/g, ' ')

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-bold leading-5 transition-colors',
        s.chip,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'h-1.5 w-1.5 shrink-0 rounded-full',
          s.dot,
        )}
      />
      {label}
    </span>
  )
}
