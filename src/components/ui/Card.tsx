
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export function Card({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-violet-100/80 bg-white shadow-[0_6px_24px_rgba(30,41,59,0.04)] transition-all duration-300',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
}) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-violet-100/80 bg-white p-4 shadow-[0_6px_24px_rgba(30,41,59,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[0_14px_32px_rgba(109,40,217,0.09)] sm:p-5">

      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-violet-50 opacity-70 transition-transform duration-500 group-hover:scale-150" />

      <div className="relative">
        <p className="text-[11px] font-bold uppercase leading-5 tracking-[0.12em] text-ink-500 transition-colors group-hover:text-violet-600">
          {label}
        </p>

        <p className="mt-2 break-words text-2xl font-extrabold leading-8 tracking-tight text-ink-900 sm:text-[1.65rem]">
          {value}
        </p>

        {sub && (
          <p className="mt-1.5 text-xs leading-5 text-ink-500">
            {sub}
          </p>
        )}

        <div className="mt-4 h-1 w-9 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-300 group-hover:w-16" />
      </div>
    </div>
  )
}
