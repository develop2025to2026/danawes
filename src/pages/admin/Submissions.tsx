
import { useState, type FormEvent } from 'react'
import {
  Download,
  CheckCheck,
  XCircle,
  FileText,
  Search,
  CalendarDays,
  ClipboardCheck,
  Phone,
  Award,
  ShieldCheck,
} from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { useDebounced } from '../../lib/useDebounced'
import { adminApi } from '../../lib/api/admin'
import {
  Button,
  Input,
  Select,
  Dialog,
  Alert,
  Textarea,
  Field,
  StatusBadge,
  Pagination,
} from '../../components/ui'
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/PageState'
import { formatColombo, recentPeriods, periodLabel } from '../../lib/billing'
import type { Submission } from '../../lib/types'

const PAGE_SIZE = 20

export function AdminSubmissions() {
  const [period, setPeriod] = useState<string | 'all'>('all')
  const [status, setStatus] = useState<string | 'all'>('all')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounced(search)
  const [page, setPage] = useState(0)

  const { data, loading, error, reload } = useAsync(
    async () => {
      // listSubmissionCounts returns everything; filter client-side for period/status/search.
      let rows = await adminApi.listSubmissionCounts(period === 'all' ? undefined : period)
      if (status !== 'all') rows = rows.filter((r) => r.status === status)
      const s = debouncedSearch.trim().toLowerCase()
      if (s) {
        rows = rows.filter((r) => {
          const name = (r.students?.profiles as { full_name?: string } | null)?.full_name ?? ''
          return name.toLowerCase().includes(s) || (r.students?.phone ?? '').includes(s)
        })
      }
      return rows
    },
    [period, status, debouncedSearch],
  )

  const [grading, setGrading] = useState<Submission | null>(null)
  const [marks, setMarks] = useState('')
  const [feedback, setFeedback] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function submitGrade(e: FormEvent) {
    e.preventDefault()
    if (!grading) return
    setFormError(null)
    const max = Number(((grading.assignments as unknown as { max_marks: string }) ?? {}).max_marks ?? 100)
    const value = Number(marks)
    if (!Number.isFinite(value) || value < 0 || value > max) {
      setFormError(`Marks must be between 0 and ${max}.`)
      return
    }
    setBusy(true)
    try {
      await adminApi.gradeSubmission(grading.id, 'reviewed', value, feedback)
      setGrading(null)
      reload()
    } catch (err) {
      setFormError(errMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function rejectPaper(sub: Submission) {
    setFormError(null)
    if (!feedback.trim()) {
      setFormError('Write a short reason in the feedback box before marking a paper as "needs re-doing".')
      return
    }
    setBusy(true)
    setActionError(null)
    try {
      await adminApi.gradeSubmission(sub.id, 'rejected', null, feedback)
      setGrading(null)
      setFeedback('')
      reload()
    } catch (err) {
      setActionError(errMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function downloadFile(sub: Submission) {
    setActionError(null)
    try {
      const url = await adminApi.getSubmissionFileUrl(sub.storage_path)
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (e) {
      setActionError(errMessage(e))
    }
  }

  function openGrade(sub: Submission) {
    setMarks(String(Number(sub.marks ?? 0)))
    setFeedback(sub.feedback ?? '')
    setFormError(null)
    setGrading(sub)
  }

  const rows = (data ?? []).slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE)

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <ShieldCheck size={14} />
              Academic management
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Paper Submissions
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Download student papers through short-lived signed links, mark them and return feedback.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <ClipboardCheck size={29} strokeWidth={1.6} />
          </div>
        </div>
      </header>

      {actionError && <Alert kind="error">{actionError}</Alert>}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Search size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Find submissions</h2>
            <p className="text-xs text-slate-500">Search and filter submitted papers</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <Input
              type="search"
              placeholder="Search name or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10"
              aria-label="Search submissions"
            />
          </div>

          <Select
            value={period}
            onChange={(e) => { setPeriod(e.target.value); setPage(0) }}
            className="w-full"
            aria-label="Filter by billing month"
          >
            <option value="all">All months</option>
            {recentPeriods(12).map((p) => (
              <option key={`${p.year}-${p.month}`} value={`${p.year}-${String(p.month).padStart(2, '0')}`}>
                {periodLabel(p.year, p.month)}
              </option>
            ))}
          </Select>

          <Select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(0) }}
            className="w-full"
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending review</option>
            <option value="reviewed">Reviewed</option>
            <option value="rejected">Re-do requested</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading submissions…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <EmptyState
            title="No submissions found"
            description="Student papers appear here as they are uploaded."
          />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-900">Submitted papers</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {(data ?? []).length} submissions found
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FileText size={19} />
            </div>
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Assignment</th>
                    <th className="px-5 py-4">Submitted</th>
                    <th className="px-5 py-4">Marks</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((s) => (
                    <tr key={s.id} className="transition-colors hover:bg-violet-50/30">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {s.students?.profiles?.full_name ?? '—'}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">{s.students?.phone}</p>
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-700">
                        {s.assignments?.title ?? '—'}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatColombo(s.created_at)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-700">
                        {s.status === 'reviewed' ? Number(s.marks ?? 0) : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={s.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            icon={<Download size={14} />}
                            onClick={() => void downloadFile(s)}
                          >
                            File
                          </Button>
                          <Button size="sm" onClick={() => openGrade(s)}>
                            {s.status === 'pending' ? 'Review' : 'Edit marks'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 p-4">
              <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
                <span>{(data ?? []).length} submissions</span>
                <span>Page {page + 1}</span>
              </div>
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={data?.length ?? rows.length + page * PAGE_SIZE}
                onPage={setPage}
              />
            </div>
          </div>

          <div className="grid gap-3 lg:hidden">
            {rows.map((s) => (
              <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
                      <FileText size={21} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">
                        {s.students?.profiles?.full_name ?? '—'}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                        <Phone size={12} />
                        {s.students?.phone}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={s.status} />
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Assignment
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {s.assignments?.title ?? '—'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        Submitted
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                        <CalendarDays size={13} />
                        {formatColombo(s.created_at)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        Marks
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-sm font-bold text-slate-800">
                        <Award size={14} className="text-violet-500" />
                        {s.status === 'reviewed' ? Number(s.marks ?? 0) : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<Download size={14} />}
                    onClick={() => void downloadFile(s)}
                  >
                    File
                  </Button>
                  <Button size="sm" onClick={() => openGrade(s)}>
                    {s.status === 'pending' ? 'Review' : 'Edit marks'}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:hidden">
            <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
              <span>{(data ?? []).length} submissions</span>
              <span>Page {page + 1}</span>
            </div>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={data?.length ?? rows.length + page * PAGE_SIZE}
              onPage={setPage}
            />
          </div>
        </>
      )}

      <Dialog
        open={Boolean(grading)}
        onClose={() => setGrading(null)}
        title="Review submission"
        wide
      >
        {grading && (
          <form onSubmit={submitGrade} className="space-y-5">
            {formError && <Alert kind="error">{formError}</Alert>}

            <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50/80 to-indigo-50/70 p-4">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <ClipboardCheck size={18} />
                </div>
                <p className="font-bold text-slate-900">Submission information</p>
              </div>

              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">Student</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {grading.students?.profiles?.full_name ?? '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Assignment</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {grading.assignments?.title}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Max marks</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {Number((grading.assignments as unknown as { max_marks: string })?.max_marks ?? 100)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Status</p>
                  <div className="mt-1">
                    <StatusBadge status={grading.status} />
                  </div>
                </div>
                {grading.note && (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-medium text-slate-500">Student note</p>
                    <p className="mt-1 text-slate-700">{grading.note}</p>
                  </div>
                )}
              </div>
            </div>

            <Button
              type="button"
              variant="secondary"
              icon={<Download size={14} />}
              onClick={() => void downloadFile(grading)}
            >
              Open the paper (signed link, 2 min)
            </Button>

            <Field label="Marks" htmlFor="subMarks" required>
              <Input
                id="subMarks"
                type="number"
                min="0"
                step="0.5"
                required
                value={marks}
                onChange={(e) => setMarks(e.target.value)}
              />
            </Field>

            <Field label="Feedback for the student" htmlFor="subFeedback">
              <Textarea
                id="subFeedback"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </Field>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={() => setGrading(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                icon={<XCircle size={15} />}
                loading={busy}
                disabled={grading.status !== 'pending'}
                onClick={() => void rejectPaper(grading)}
              >
                Ask student to re-do
              </Button>
              <Button
                type="submit"
                variant="success"
                icon={<CheckCheck size={15} />}
                loading={busy}
              >
                Save marks &amp; review
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  )
}
