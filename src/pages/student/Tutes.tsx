import { useMemo, useState } from 'react'
import { ExternalLink, NotebookPen, Search } from 'lucide-react'
import { useAsync } from '../../lib/useAsync'
import { studentApi } from '../../lib/api/student'
import { Select, Input, EmptyState } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import type { Tute } from '../../lib/types'

/** Student view of tutes, grouped by lesson/topic number. RLS gates the rows. */
export function StudentTutes() {
  const { data, loading, error, reload } = useAsync(() => studentApi.myTutes(), [])
  const [courseFilter, setCourseFilter] = useState('all')
  const [search, setSearch] = useState('')

  const courses = useMemo(() => {
    const seen = new Map<string, string>()
    for (const t of data ?? []) seen.set(t.course_id, t.courses?.title ?? '')
    return [...seen.entries()]
  }, [data])

  const visible = useMemo(() => {
    const s = search.trim().toLowerCase()
    return (data ?? [])
      .filter(
        (t: Tute) =>
          (courseFilter === 'all' || t.course_id === courseFilter) &&
          (!s || `${t.title} ${t.description ?? ''} ${t.grade_label ?? ''} ${t.topic_no}`.toLowerCase().includes(s)),
      )
      .sort((a, b) => a.topic_no.localeCompare(b.topic_no, undefined, { numeric: true }))
  }, [data, courseFilter, search])

  if (loading) return <LoadingState label="Loading tutes…" />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink-900">Tutes</h1>
        <p className="mt-1 text-sm text-ink-500">
          Tute sheets for your paid courses, by lesson/topic. Open in Google Drive and download the PDF
          there.
        </p>
      </header>

      <form className="flex flex-wrap items-center gap-3" onSubmit={(e) => e.preventDefault()}>
        <div className="relative min-w-56 flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <Input
            type="search"
            placeholder="Search tutes or topic numbers…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            aria-label="Search tutes"
          />
        </div>
        <Select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="w-48" aria-label="Filter tutes by course">
          <option value="all">All courses</option>
          {courses.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </Select>
      </form>

      {visible.length === 0 ? (
        <EmptyState
          title={data && data.length > 0 ? 'No tutes match your filters' : 'No tutes yet'}
          description={
            data && data.length > 0
              ? 'Try a different course or search term.'
              : 'Tutes your teacher publishes will appear here once you are enrolled and paid.'
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visible.map((t) => (
            <article key={t.id} className="flex flex-col justify-between rounded-2xl border border-violet-100 bg-white p-5 shadow-card transition hover:border-violet-200">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700">
                    Topic {t.topic_no}
                  </span>
                  {t.grade_label && (
                    <span className="rounded-full bg-ink-50 px-2.5 py-1 text-xs font-semibold text-ink-600">
                      {t.grade_label}
                    </span>
                  )}
                  <span className="text-xs font-medium text-ink-400">{t.courses?.title}</span>
                </div>
                <h2 className="mt-2.5 font-semibold text-ink-900">{t.title}</h2>
                {t.description && <p className="mt-1 text-sm text-ink-500">{t.description}</p>}
              </div>
              <div className="mt-4">
                {t.drive_url ? (
                  <a
                    className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 transition hover:text-violet-900"
                    href={t.drive_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <NotebookPen size={16} />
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
