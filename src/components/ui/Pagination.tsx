import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Pagination({
  page,
  pageSize,
  total,
  onPage,
}: {
  page: number
  pageSize: number
  total: number
  onPage: (p: number) => void
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize))

  if (pages <= 1) return null

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 border-t border-violet-100 py-4"
      aria-label="Pagination"
    >
      <p className="text-xs font-medium text-slate-500">
        <span className="font-bold text-violet-700">{total}</span>
        {' '}total
        <span className="mx-2 text-violet-200">·</span>
        Page <span className="font-semibold text-slate-800">{page + 1}</span>
        {' '}of{' '}
        <span className="font-semibold text-slate-800">{pages}</span>
      </p>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPage(page - 1)}
          disabled={page === 0}
          aria-label="Previous page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-violet-100 bg-white text-violet-700 shadow-sm transition-all duration-200 hover:border-violet-300 hover:bg-violet-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-violet-100 disabled:hover:bg-white disabled:hover:shadow-sm"
        >
          <ChevronLeft size={17} />
        </button>

        <button
          onClick={() => onPage(page + 1)}
          disabled={page >= pages - 1}
          aria-label="Next page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-violet-100 bg-white text-violet-700 shadow-sm transition-all duration-200 hover:border-violet-300 hover:bg-violet-50 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-violet-100 disabled:hover:bg-white disabled:hover:shadow-sm"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </nav>
  )
}