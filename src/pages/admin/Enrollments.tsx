
import { useState } from 'react'
import {
  Users,
  UserCheck,
  BookOpen,
  Clock3,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  GraduationCap,
  CalendarDays,
  Phone,
  MessageSquare,
  Trash2,
  ArrowRight,
} from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import { StatusBadge, Button, Dialog, Alert, Textarea, Field } from '../../components/ui'
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/PageState'
import { formatColombo } from '../../lib/billing'
import type { Enrollment, EnrollmentRequest } from '../../lib/types'

interface Names {
  requests: EnrollmentRequest[]
  active: Enrollment[]
}

export function AdminEnrollments() {
  const { data, loading, error, reload } = useAsync(async (): Promise<Names> => {
    const [requests, active] = await Promise.all([
      adminApi.listRequests('all'),
      adminApi.listEnrollments('all'),
    ])
    return { requests, active }
  }, [])

  const [reviewing, setReviewing] = useState<EnrollmentRequest | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [removing, setRemoving] = useState<Enrollment | null>(null)
  const [removeBusy, setRemoveBusy] = useState(false)

  async function review(request: EnrollmentRequest, approve: boolean) {
    setBusy(true)
    setActionError(null)
    try {
      await adminApi.reviewRequest(request.id, approve, note)
      setReviewing(null)
      setNote('')
      reload()
    } catch (e) {
      setActionError(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  async function removeAccess(e: Enrollment) {
    setActionError(null)
    setRemoveBusy(true)
    try {
      await adminApi.setEnrollmentStatus(e.user_id, e.course_id, 'removed')
      setRemoving(null)
      reload()
    } catch (err) {
      setActionError(errMessage(err))
    } finally {
      setRemoveBusy(false)
    }
  }

  if (loading) return <LoadingState />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return null

  const pending = data.requests.filter((r) => r.status === 'pending')
  const reviewed = data.requests.filter((r) => r.status !== 'pending')
  const activeEnrollments = data.active.filter((e) => e.status === 'active')

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <GraduationCap size={14} />
              Student Access Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Enrollments
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Review student enrollment requests, manage course permissions and monitor active enrollments.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <Users size={31} strokeWidth={1.5} />
          </div>
        </div>
      </header>

      {actionError && <Alert kind="error">{actionError}</Alert>}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock3 size={21} />
            </div>
            <span className="text-xs font-semibold text-amber-600">Pending</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">{pending.length}</p>
          <p className="mt-1 text-sm text-slate-500">Requests awaiting review</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <UserCheck size={21} />
            </div>
            <span className="text-xs font-semibold text-emerald-600">Active</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">{activeEnrollments.length}</p>
          <p className="mt-1 text-sm text-slate-500">Active course enrollments</p>
        </div>

        <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ShieldCheck size={21} />
            </div>
            <span className="text-xs font-semibold text-indigo-600">Reviewed</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">{reviewed.length}</p>
          <p className="mt-1 text-sm text-slate-500">Previously reviewed requests</p>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Clock3 size={19} className="text-amber-500" />
              Pending requests
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enrollment requests that need your attention.
            </p>
          </div>

          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
            {pending.length} pending
          </span>
        </div>

        {pending.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={24} />
            </div>
            <p className="mt-3 font-semibold text-slate-800">All caught up!</p>
            <p className="mt-1 text-sm text-slate-500">No pending enrollment requests.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {pending.map((r) => (
              <article
                key={r.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <Users size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="break-words font-bold text-slate-900">
                        {r.students?.profiles?.full_name ?? '—'}
                      </h3>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <Phone size={12} />
                        {r.students?.phone}
                      </p>

                      <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
                        Wants to join
                        <BookOpen size={14} className="text-violet-500" />
                        <strong className="text-slate-800">{r.courses?.title}</strong>
                        <span className="text-slate-400">({r.courses?.grade_label})</span>
                      </p>

                      {r.note && (
                        <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                          <MessageSquare size={14} className="mt-0.5 shrink-0 text-slate-400" />
                          <p className="text-sm leading-5 text-slate-600">“{r.note}”</p>
                        </div>
                      )}

                      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
                        <CalendarDays size={12} />
                        {formatColombo(r.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-2 sm:justify-end">
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => { setReviewing(r); setNote('') }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 size={14} />
                        Approve
                      </span>
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => { setReviewing(r); setNote('') }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <XCircle size={14} />
                        Reject
                      </span>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <ShieldCheck size={19} className="text-indigo-600" />
            Review history
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Previously approved and rejected enrollment requests.
          </p>
        </div>

        {reviewed.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <ShieldCheck size={23} />
            </div>
            <p className="mt-3 font-semibold text-slate-800">No review history</p>
            <p className="mt-1 text-sm text-slate-500">Reviewed requests will appear here.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Course</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Reviewed</th>
                    <th className="px-5 py-4">Note</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {reviewed.map((r) => (
                    <tr key={r.id} className="transition-colors hover:bg-violet-50/30">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {r.students?.profiles?.full_name ?? '—'}
                      </td>
                      <td className="px-5 py-4 text-slate-600">{r.courses?.title}</td>
                      <td className="px-5 py-4"><StatusBadge status={r.status} /></td>
                      <td className="px-5 py-4 text-slate-500">
                        {r.reviewed_at ? formatColombo(r.reviewed_at) : '—'}
                      </td>
                      <td className="max-w-xs px-5 py-4 text-slate-500">
                        <span className="block truncate">{r.review_note ?? '—'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {reviewed.map((r) => (
                <div key={r.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-slate-900">
                        {r.students?.profiles?.full_name ?? '—'}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">{r.courses?.title}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span>Reviewed</span>
                    <span>{r.reviewed_at ? formatColombo(r.reviewed_at) : '—'}</span>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-500">Review note</p>
                    <p className="mt-1 break-words text-sm text-slate-600">{r.review_note ?? '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <UserCheck size={19} className="text-emerald-600" />
              Active enrollments
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Students who currently have access to their approved courses.
            </p>
          </div>

          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            {activeEnrollments.length} active
          </span>
        </div>

        {activeEnrollments.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <EmptyState
              title="No active enrollments"
              description="Approved enrollment grants will appear here."
            />
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Course</th>
                    <th className="px-5 py-4">Approved</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {activeEnrollments.map((e) => (
                    <tr key={`${e.user_id}-${e.course_id}`} className="transition-colors hover:bg-violet-50/30">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {e.students?.profiles?.full_name ?? '—'}
                      </td>
                      <td className="px-5 py-4 text-slate-600">{e.students?.phone}</td>
                      <td className="px-5 py-4 text-slate-600">{e.courses?.title}</td>
                      <td className="px-5 py-4 text-slate-500">{formatColombo(e.approved_at)}</td>
                      <td className="px-5 py-4 text-right">
                        <Button size="sm" variant="ghost" onClick={() => setRemoving(e)}>
                          <span className="inline-flex items-center gap-1.5">
                            <Trash2 size={14} />
                            Remove access
                          </span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {activeEnrollments.map((e) => (
                <article key={`${e.user_id}-${e.course_id}`} className="space-y-4 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <GraduationCap size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="break-words font-bold text-slate-900">
                        {e.students?.profiles?.full_name ?? '—'}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <Phone size={12} />
                        {e.students?.phone}
                      </p>
                    </div>

                    <StatusBadge status="active">active</StatusBadge>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-medium text-slate-500">Enrolled course</p>
                    <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <BookOpen size={15} className="text-violet-500" />
                      {e.courses?.title}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={13} />
                      Approved
                    </span>
                    <span>{formatColombo(e.approved_at)}</span>
                  </div>

                  <Button size="sm" variant="ghost" block onClick={() => setRemoving(e)}>
                    <span className="inline-flex items-center justify-center gap-2">
                      <Trash2 size={14} />
                      Remove access
                    </span>
                  </Button>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      <Dialog
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title="Review enrollment request"
      >
        {reviewing && (
          <div className="space-y-5">
            <div className="rounded-xl border border-violet-100 bg-violet-50/70 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600">
                  <GraduationCap size={20} />
                </div>
                <div className="min-w-0">
                  <p className="break-words font-semibold text-slate-900">
                    {reviewing.students?.profiles?.full_name}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                    <ArrowRight size={13} />
                    <strong>{reviewing.courses?.title}</strong>
                  </p>
                </div>
              </div>
            </div>

            <Field label="Note (optional; shown to the student)" htmlFor="enrollNote">
              <Textarea
                id="enrollNote"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a review note..."
              />
            </Field>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={() => setReviewing(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                disabled={busy}
                onClick={() => void review(reviewing, false)}
              >
                <span className="inline-flex items-center gap-1.5">
                  <XCircle size={14} />
                  Reject
                </span>
              </Button>
              <Button
                variant="success"
                loading={busy}
                onClick={() => void review(reviewing, true)}
              >
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  Approve &amp; grant access
                </span>
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title="Remove course access"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600">
              <Trash2 size={19} />
            </div>

            <p className="text-sm leading-6 text-rose-900">
              Remove <strong>{removing?.students?.profiles?.full_name ?? 'this student'}</strong> from{' '}
              <strong>{removing?.courses?.title}</strong>? The student immediately loses access to this
              course's content. This cannot be undone.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setRemoving(null)}>
              Cancel
            </Button>

            <Button
              variant="danger"
              loading={removeBusy}
              onClick={() => removing && void removeAccess(removing)}
            >
              <span className="inline-flex items-center gap-1.5">
                <Trash2 size={14} />
                Remove access
              </span>
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
