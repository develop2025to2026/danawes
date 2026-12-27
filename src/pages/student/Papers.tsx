import { useMemo, useState } from 'react'
import { ExternalLink, FileText, Search } from 'lucide-react'
import { useAsync } from '../../lib/useAsync'
import { studentApi } from '../../lib/api/student'
import { Select, Input, EmptyState } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import type { QuestionPaper } from '../../lib/types'

/** Student view of question papers. Only RLS-authorized rows reach here. */
export function StudentPapers() {
  const { data, loading, error, reload } = useAsync(() => studentApi.myQuestionPapers(), [])
  const [courseFilter, setCourseFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [search, setSearch] = useState('')

  const courses = useMemo(() => {
    const seen = new Map<string, string>()
    for (const p of data ?? []) seen.set(p.course_id, p.courses?.title ?? '')
    return [...seen.entries()]
  }, [data])

  const years = useMemo(
    () => [...new Set((data ?? []).map((p) => p.paper_year))].sort((a, b) => b - a),
    [data],
  )

  const visible = useMemo(() => {
    const s = search.trim().toLowerCase()
    return (data ?? []).filter(
      (p: QuestionPaper) =>
        (courseFilter === 'all' || p.course_id === courseFilter) &&
        (yearFilter === 'all' || String(p.paper_year) === yearFilter) &&
        (!s || `${p.title} ${p.description ?? ''} ${p.grade_label ?? ''}`.toLowerCase().includes(s)),
    )
  }, [data, courseFilter, yearFilter, search])

  if (loading) return <LoadingState label="Loading question papers…" />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink-900">Question Papers</h1>
        <p className="mt-1 text-sm text-ink-500">
          Past and practice papers for your paid courses. Papers open in Google Drive — download the PDF
          from there.
        </p>
      </header>

      <form className="flex flex-wrap items-center gap-3" onSubmit={(e) => e.preventDefault()}>
        <div className="relative min-w-56 flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <Input
            type="search"
            placeholder="Search papers…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            aria-label="Search question papers"
          />
        </div>
        <Select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="w-48" aria-label="Filter papers by course">
          <option value="all">All courses</option>
          {courses.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </Select>
        <Select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="w-32" aria-label="Filter papers by year">
          <option value="all">All years</option>
          {years.map((y) => <option key={y} value={String(y)}>{y}</option>)}
        </Select>
      </form>

      {visible.length === 0 ? (
        <EmptyState
          title={data && data.length > 0 ? 'No papers match your filters' : 'No question papers yet'}
          description={
            data && data.length > 0
              ? 'Try a different course, year or search term.'
              : 'Papers your teacher publishes will appear here once you are enrolled and paid.'
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visible.map((p) => (
            <article key={p.id} className="flex flex-col justify-between rounded-2xl border border-violet-100 bg-white p-5 shadow-card transition hover:border-violet-200">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700">
                    {p.paper_year}
                  </span>
                  {p.grade_label && (
                    <span className="rounded-full bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-600">
                      {p.grade_label}
                    </span>
                  )}
                  <span className="text-xs font-medium text-ink-400">{p.courses?.title}</span>
                </div>
                <h2 className="mt-2.5 font-semibold text-ink-900">{p.title}</h2>
                {p.description && <p className="mt-1 text-sm text-ink-500">{p.description}</p>}
              </div>
              <div className="mt-4">
                {p.drive_url ? (
                  <a
                    className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition hover:text-violet-900"
                    href={p.drive_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FileText size={16} />
                    Open in Google Drive
                    <ExternalLink size={14} className="opacity-60" />
                  </a>
                ) : (
                  <p className="text-sm font-medium text-rose-600">Link unavailable — contact the teacher.</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
