
import { useState } from 'react'
import {
  Users,
  Search,
  Clock3,
  GraduationCap,
  Phone,
  CalendarDays,
  Eye,
  CheckCircle2,
  XCircle,
  School,
  ClipboardList,
  Filter,
  UserCog,
  ShieldAlert,
} from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { useDebounced } from '../../lib/useDebounced'
import { adminApi } from '../../lib/api/admin'
import { isUuid } from '../../lib/validators'
import {
  Pagination,
  Button,
  Input,
  Select,
  Dialog,
  Alert,
  Textarea,
  Field,
  StatusBadge,
} from '../../components/ui'
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/PageState'
import { formatColombo } from '../../lib/billing'
import type { Student } from '../../lib/types'

const PAGE_SIZE = 15

/**
 * Students management (also renders the pending-approval workflow for
 * the Registrations Requests page when `mode="pending"`).
 */
export function StudentsPanel({ mode }: { mode: 'all' | 'pending' }) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounced(search)
  const [status, setStatus] = useState(mode === 'pending' ? 'pending' : 'all')
  const [page, setPage] = useState(0)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [reviewing, setReviewing] = useState<Student | null>(null)
  const [reviewNote, setReviewNote] = useState('')
  const [inspect, setInspect] = useState<Student | null>(null)

  // TEMPORARY admin action: promote an existing profile to administrator.
  // Only rendered for admins (page is behind RequireRole), and the actual
  // promotion runs through an RPC that re-checks admin rights server-side.
  const [promoId, setPromoId] = useState('')
  const [promoConfirm, setPromoConfirm] = useState(false)
  const [promoting, setPromoting] = useState(false)
  const [promoError, setPromoError] = useState<string | null>(null)
  const [promoDone, setPromoDone] = useState<string | null>(null)

  const { data, loading, error, reload } = useAsync(
    () => adminApi.listStudents(debouncedSearch, status, page),
    [debouncedSearch, status, page],
  )

  async function review(student: Student, approve: boolean) {
    setBusyId(student.user_id)
    setActionError(null)
    try {
      await adminApi.reviewRegistration(student.user_id, approve, reviewNote)
      setReviewing(null)
      setReviewNote('')
      reload()
    } catch (e) {
      setActionError(errMessage(e))
    } finally {
      setBusyId(null)
    }
  }

  /** Runs after the confirm dialog. Validates, calls the RPC, refreshes. */
  async function promoteToAdmin() {
    setPromoError(null)
    const id = promoId.trim()
    if (!isUuid(id)) {
      setPromoError('Enter a valid user UUID, e.g. 3fa85f64-5717-4562-b3fc-2c963f66afa6.')
      return
    }
    setPromoting(true)
    try {
      await adminApi.promoteProfileToAdmin(id)
      setPromoDone(id)
      setPromoId('')
      setPromoConfirm(false)
      reload() // refresh the directory so updated profile data shows
    } catch (e) {
      setPromoError(errMessage(e))
    } finally {
      setPromoting(false)
    }
  }

  // Full splash only on first load; on refetches the toolbar (search
  // box) stays mounted so typing is never interrupted.
  if (loading && !data) return <LoadingState label="Loading students…" />
  if (error) return <ErrorState message={error} onRetry={reload} />

  const rows = data?.rows ?? []
  const total = data?.count ?? 0

  return (
    <div className="space-y-6">
      {actionError && <Alert kind="error">{actionError}</Alert>}

      {mode === 'all' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Filter size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Find students</h2>
              <p className="text-xs text-slate-500">Search and filter registered students</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Input
                type="search"
                placeholder="Search name, phone or school…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(0)
                }}
                className="w-full pl-10"
                aria-label="Search students"
              />
            </div>

            <div className="sm:w-56">
              <Select
                value={status}
                onChange={(e) => { setStatus(e.target.value); setPage(0) }}
                className="w-full"
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending approval</option>
                <option value="rejected">Rejected</option>
              </Select>
            </div>
          </div>
        </div>
      )}

      {mode === 'all' && (
        <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <UserCog size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Administrator access <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">temporary tool</span>
              </h2>
              <p className="text-xs text-slate-500">
                Promote an existing user to administrator by their UUID. The server checks your own admin rights before applying this.
              </p>
            </div>
          </div>

          {promoDone && (
            <Alert kind="success">
              User <span className="font-mono break-all">{promoDone}</span> is now an administrator. The change applies on their next sign-in refresh.
            </Alert>
          )}
          {promoError && <Alert kind="error">{promoError}</Alert>}

          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault()
              if (isUuid(promoId.trim())) setPromoConfirm(true)
              else setPromoError('Enter a valid user UUID, e.g. 3fa85f64-5717-4562-b3fc-2c963f66afa6.')
            }}
          >
            <div className="flex-1">
              <Input
                type="text"
                value={promoId}
                onChange={(e) => { setPromoId(e.target.value); setPromoDone(null) }}
                placeholder="User UUID, e.g. 3fa85f64-5717-4562-b3fc-2c963f66afa6"
                className="w-full font-mono text-xs"
                aria-label="User UUID to promote to administrator"
                spellCheck={false}
              />
            </div>
            <Button type="submit" variant="secondary" disabled={promoting} className="sm:w-44 shrink-0">
              <UserCog size={15} />
              Make administrator
            </Button>
          </form>
        </div>
      )}

      {mode === 'pending' && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm">
            <Clock3 size={21} />
          </div>
          <div>
            <p className="font-bold text-amber-900">Registration review queue</p>
            <p className="mt-0.5 text-xs leading-5 text-amber-800">
              Review student information and approve or reject pending registrations.
            </p>
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <EmptyState
            title={mode === 'pending' ? 'No registration requests' : 'No students found'}
            description={mode === 'pending'
              ? 'New student registrations waiting for approval will appear here.'
              : 'Try a different search or status filter.'}
          />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-900">
                {mode === 'pending' ? 'Pending registrations' : 'Student directory'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {total} {total === 1 ? 'student' : 'students'} found
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              {mode === 'pending' ? <ClipboardList size={18} /> : <Users size={18} />}
            </div>
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">School / O/L year</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Registered</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((s) => {
                    const p = s.profiles as { full_name: string; email: string } | undefined
                    return (
                      <tr key={s.user_id} className="transition-colors hover:bg-violet-50/30">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-800">{p?.full_name ?? '—'}</p>
                          <p className="mt-0.5 text-xs text-slate-400">{p?.email}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-2 text-slate-600">
                            <Phone size={14} className="text-slate-400" />
                            {s.phone}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-700">{s.school}</p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {s.grade_label ? `${s.grade_label} · ` : ''}O/L {s.ol_sitting_year}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={s.status} />
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-500">
                          {formatColombo(s.created_at)}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            {s.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="success"
                                  loading={busyId === s.user_id}
                                  onClick={() => { setReviewing(s); setReviewNote('') }}
                                >
                                  <CheckCircle2 size={14} />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => { setReviewing(s); setReviewNote('') }}
                                >
                                  <XCircle size={14} />
                                  Reject
                                </Button>
                              </>
                            )}
                            <Button size="sm" variant="secondary" onClick={() => setInspect(s)}>
                              <Eye size={14} />
                              Details
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 lg:hidden">
            {rows.map((s) => {
              const p = s.profiles as { full_name: string; email: string } | undefined
              return (
                <div key={s.user_id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
                        <GraduationCap size={21} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">{p?.full_name ?? '—'}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-400">{p?.email}</p>
                      </div>
                    </div>
                    <StatusBadge status={s.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Phone size={15} className="shrink-0 text-slate-400" />
                      <span className="break-all">{s.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <School size={15} className="shrink-0 text-slate-400" />
                      <span>{s.school}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <GraduationCap size={15} className="shrink-0 text-slate-400" />
                      <span>
                        {s.grade_label ? `${s.grade_label} · ` : ''}O/L {s.ol_sitting_year}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CalendarDays size={15} className="shrink-0 text-slate-400" />
                      <span>{formatColombo(s.created_at)}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    {s.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          loading={busyId === s.user_id}
                          onClick={() => { setReviewing(s); setReviewNote('') }}
                        >
                          <CheckCircle2 size={14} />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => { setReviewing(s); setReviewNote('') }}
                        >
                          <XCircle size={14} />
                          Reject
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="secondary" onClick={() => setInspect(s)}>
                      <Eye size={14} />
                      Details
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPage={setPage} />

      {/* Approve / reject dialog */}
      <Dialog
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title={reviewing?.status === 'pending' ? 'Review registration' : 'Change registration status'}
      >
        {reviewing && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void review(reviewing, true)
            }}
            className="space-y-5"
          >
            <div className="rounded-xl border border-violet-100 bg-violet-50/60 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <GraduationCap size={20} />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{reviewing.profiles?.full_name}</p>
                  <p className="text-xs text-slate-500">{reviewing.phone}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                School: {reviewing.school || '—'} · {reviewing.grade_label ? `${reviewing.grade_label} · ` : ''}O/L{' '}
                {reviewing.ol_sitting_year}.
              </p>
            </div>

            <Field
              label="Note for the record (optional)"
              htmlFor="reviewNote"
              hint="No reason is required to reject — leave this empty if you prefer."
            >
              <Textarea
                id="reviewNote"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />
            </Field>

            <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row">
              <Button type="button" variant="ghost" onClick={() => setReviewing(null)}>
                Cancel
              </Button>

              {reviewing.status !== 'rejected' ? (
                <>
                  <Button
                    type="button"
                    variant="danger"
                    loading={busyId === reviewing.user_id}
                    onClick={() => void review(reviewing, false)}
                  >
                    <XCircle size={15} />
                    Reject registration
                  </Button>
                  <Button
                    type="button"
                    variant="success"
                    loading={busyId === reviewing.user_id}
                    onClick={() => void review(reviewing, true)}
                  >
                    <CheckCircle2 size={15} />
                    Approve registration
                  </Button>
                </>
              ) : (
                <Button type="submit" loading={busyId === reviewing.user_id}>
                  <CheckCircle2 size={15} />
                  Approve registration
                </Button>
              )}
            </div>
          </form>
        )}
      </Dialog>

      {/* Promote-to-admin confirm dialog (temporary tool) */}
      <Dialog open={promoConfirm} onClose={() => !promoting && setPromoConfirm(false)} title="Promote to administrator">
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <ShieldAlert size={20} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-bold text-amber-900">This grants full admin access</p>
              <p className="mt-1 break-all text-sm text-amber-800">
                <span className="font-mono">{promoId.trim()}</span> will manage courses, payments, students and settings.
              </p>
            </div>
          </div>

          {promoError && <Alert kind="error">{promoError}</Alert>}

          <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row">
            <Button type="button" variant="ghost" disabled={promoting} onClick={() => setPromoConfirm(false)}>
              Cancel
            </Button>
            <Button type="button" loading={promoting} onClick={() => void promoteToAdmin()}>
              <UserCog size={15} />
              Promote to administrator
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Details dialog */}
      <Dialog
        open={Boolean(inspect)}
        onClose={() => setInspect(null)}
        title="Student details"
      >
        {inspect && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-violet-50 to-indigo-50 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                <GraduationCap size={23} />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-slate-900">{inspect.profiles?.full_name ?? '—'}</p>
                <p className="truncate text-xs text-slate-500">{inspect.profiles?.email}</p>
              </div>
            </div>

            <dl className="divide-y divide-slate-100">
              {[
                ['Name', inspect.profiles?.full_name],
                ['Email (login identity)', inspect.profiles?.email],
                ['Phone', inspect.phone],
                ['School', inspect.school],
                ['Address', inspect.address],
                ['Grade', inspect.grade_label || '—'],
                ['O/L sitting year', String(inspect.ol_sitting_year)],
                ['Status', inspect.status],
                ['Teacher note', inspect.review_note ?? '—'],
                ['Reviewed at', inspect.reviewed_at ? formatColombo(inspect.reviewed_at) : 'Not reviewed yet'],
                ['Registered', formatColombo(inspect.created_at)],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
                  <dt className="w-full shrink-0 text-xs font-semibold text-slate-500 sm:w-40">
                    {k}
                  </dt>
                  <dd className="min-w-0 break-words text-sm font-medium text-slate-800">
                    {String(v ?? '—')}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </Dialog>
    </div>
  )
}

export function AdminStudents() {
  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-violet-200/30 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <Users size={27} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Students
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Search, review and manage every registered student.
            </p>
          </div>
        </div>
      </header>

      <StudentsPanel mode="all" />
    </div>
  )
}

export function AdminRegistrations() {
  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-indigo-200/30 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <ClipboardList size={27} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Registration Requests
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
              Approve or reject pending student registrations. Rejected students may be re-approved later from Students.
            </p>
          </div>
        </div>
      </header>

      <StudentsPanel mode="pending" />
    </div>
  )
}
