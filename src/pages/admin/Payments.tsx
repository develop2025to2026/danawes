
import { useState, type FormEvent } from 'react'
import {
  Search,
  CreditCard,
  Wallet,
  Clock3,
  CheckCircle2,
  XCircle,
  BookOpen,
  CalendarDays,
  Phone,
  History,
  ShieldCheck,
  Filter,
  Eye,
  X,
  Check,
  AlertTriangle,
  UserPlus,
  User,
} from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { useDebounced } from '../../lib/useDebounced'
import { adminApi } from '../../lib/api/admin'
import {
  Button, Input, Select, Dialog, Alert, Field, StatusBadge, Pagination,
} from '../../components/ui'
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/PageState'
import { formatLKR, formatColombo, periodLabel, pickerPeriods } from '../../lib/billing'
import type { Payment, Student } from '../../lib/types'

const PAGE_SIZE = 20

export function AdminPayments() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounced(search)
  const [courseId, setCourseId] = useState('all')
  const [period, setPeriod] = useState('all')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(0)

  const { data: courses } = useAsync(() => adminApi.listCourses(), [])

  const { data, loading, error, reload } = useAsync(
    () =>
      adminApi.listPayments({
        courseId: courseId === 'all' ? undefined : courseId,
        period: period === 'all' ? undefined : period,
        status,
        search: debouncedSearch,
        page,
      }),
    [debouncedSearch, courseId, period, status, page],
  )

  const [reviewing, setReviewing] = useState<Payment | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [studentHistory, setStudentHistory] = useState<Payment[] | null>(null)

  async function setPayment(payment: Payment, approve: boolean) {
    setBusy(true)
    setActionError(null)
    try {
      await adminApi.reviewPayment(payment.id, approve)
      setReviewing(null)
      reload()
    } catch (e) {
      setActionError(errMessage(e))
    } finally {
      setBusy(false)
    }
  }

  async function openReview(payment: Payment) {
    setActionError(null)
    setReviewing(payment)
    // Student's full payment history for this course
    try {
      const { rows } = await adminApi.listPayments({
        courseId: payment.course_id,
        search: payment.students?.phone,
        page: 0,
      })
      setStudentHistory(rows.filter((r) => r.user_id === payment.user_id))
    } catch {
      setStudentHistory(null)
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setPage(0)
  }

  // ------------------------------------------------------------------
  // Create a pending payment record for an approved student (backfill
  // when the student paid at the bank but their record is missing).
  // The approval itself still goes through review_payment — creating a
  // record never grants access.
  // ------------------------------------------------------------------
  const [createOpen, setCreateOpen] = useState(false)
  const [studentQuery, setStudentQuery] = useState('')
  const [studentResults, setStudentResults] = useState<Student[] | null>(null)
  const [studentSearchBusy, setStudentSearchBusy] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [newCourseId, setNewCourseId] = useState('')
  const [newPeriod, setNewPeriod] = useState<string | null>(null)
  const [newReference, setNewReference] = useState('')
  const [createBusy, setCreateBusy] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  async function searchStudents() {
    setCreateError(null)
    setStudentSearchBusy(true)
    try {
      const { rows } = await adminApi.listStudents(studentQuery, 'approved', 0)
      setStudentResults(rows)
      if (rows.length === 0) setCreateError('No approved students match that search.')
    } catch (e) {
      setCreateError(errMessage(e))
      setStudentResults(null)
    } finally {
      setStudentSearchBusy(false)
    }
  }

  const periods = pickerPeriods(12, 0)
  const selectedCourse = (courses ?? []).find((c) => c.id === newCourseId)

  async function createRecord(approve: boolean) {
    setCreateError(null)
    if (!selectedStudent) return setCreateError('Select an approved student first.')
    if (!newCourseId) return setCreateError('Select a course.')
    if (!newPeriod) return setCreateError('Select the billing month.')
    if (!selectedCourse) return setCreateError('Course not found — refresh and try again.')

    setCreateBusy(true)
    try {
      const [y, m] = newPeriod.split('-')
      const recordId = await adminApi.createPayment({
        userId: selectedStudent.user_id,
        courseId: newCourseId,
        year: Number(y),
        month: Number(m),
        amount: Number(selectedCourse.monthly_fee_lkr),
        referenceNote: newReference,
      })
      if (approve) await adminApi.reviewPayment(recordId, true)
      setCreateOpen(false)
      setStudentQuery('')
      setStudentResults(null)
      setSelectedStudent(null)
      setNewCourseId('')
      setNewPeriod(null)
      setNewReference('')
      setStatus(approve ? 'approved' : 'pending')
      setPage(0)
      reload()
    } catch (e) {
      setCreateError(errMessage(e))
    } finally {
      setCreateBusy(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <ShieldCheck size={14} />
              Payment Verification
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Monthly Payments
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Verify bank receipts received through WhatsApp and approve the exact billing month and course.
              Reviewer name and timestamp are recorded automatically by the database.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <CreditCard size={30} strokeWidth={1.5} />
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Approving a payment also establishes the student's course enrollment automatically — nothing is
          unlocked by a WhatsApp message alone.
        </p>
        <Button
          icon={<UserPlus size={15} />}
          variant="secondary"
          onClick={() => {
            setCreateError(null)
            setSelectedStudent(null)
            setStudentResults(null)
            setNewCourseId('')
            setNewPeriod(null)
            setCreateOpen(true)
          }}
        >
          Find student & approve
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Wallet size={21} />
            </div>
            <span className="text-xs font-semibold text-violet-600">Current results</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">
            {data?.count ?? 0}
          </p>
          <p className="mt-1 text-sm text-slate-500">Matching payment records</p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock3 size={21} />
            </div>
            <span className="text-xs font-semibold text-amber-600">Pending</span>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {status === 'pending' ? (data?.count ?? 0) : '—'}
          </p>
          <p className="mt-1 text-sm text-slate-500">Awaiting verification</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={21} />
            </div>
            <span className="text-xs font-semibold text-emerald-600">Approved</span>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {status === 'approved' ? (data?.count ?? 0) : '—'}
          </p>
          <p className="mt-1 text-sm text-slate-500">Approved payment records</p>
        </div>

        <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <XCircle size={21} />
            </div>
            <span className="text-xs font-semibold text-rose-600">Rejected</span>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {status === 'rejected' ? (data?.count ?? 0) : '—'}
          </p>
          <p className="mt-1 text-sm text-slate-500">Rejected payment records</p>
        </div>
      </div>

      {actionError && <Alert kind="error">{actionError}</Alert>}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Payment records</h2>
          <p className="mt-1 text-sm text-slate-500">
            Search students and filter payments before reviewing.
          </p>
        </div>

        <form
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          onSubmit={onSubmit}
        >
          <div className="mb-4 flex items-center gap-2">
            <Filter size={17} className="text-violet-600" />
            <h3 className="text-sm font-bold text-slate-800">Search & filters</h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                type="search"
                placeholder="Search student name or phone…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9"
                aria-label="Search payments"
              />
            </div>

            <Select
              value={courseId}
              onChange={(e) => { setCourseId(e.target.value); setPage(0) }}
              className="w-full"
              aria-label="Filter by course"
            >
              <option value="all">All courses</option>
              {(courses ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </Select>

            <Select
              value={period}
              onChange={(e) => { setPeriod(e.target.value); setPage(0) }}
              className="w-full"
              aria-label="Filter by billing month"
            >
              <option value="all">All months</option>
              {pickerPeriods(12, 0).map((p) => (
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
              <option value="pending">Awaiting verification</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </Select>
          </div>
        </form>
      </section>

      {loading ? (
        <LoadingState label="Loading payments…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (data?.rows ?? []).length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <EmptyState
            title="No payment records"
            description="Adjust the filters above or wait for students to mark payments as sent."
          />
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1150px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Phone</th>
                    <th className="px-5 py-4">Course</th>
                    <th className="px-5 py-4">Billing month</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Recorded</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {(data?.rows ?? []).map((p) => (
                    <tr key={p.id} className="align-top transition-colors hover:bg-violet-50/30">
                      <td className="px-5 py-4">
                        <span className="font-semibold text-slate-800">
                          {p.students?.profiles?.full_name ?? '—'}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        <span className="flex items-center gap-2">
                          <Phone size={13} className="text-slate-400" />
                          {p.students?.phone}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        <span className="flex items-center gap-2">
                          <BookOpen size={14} className="shrink-0 text-violet-500" />
                          {p.courses?.title}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={14} className="text-violet-500" />
                          {periodLabel(p.billing_year, p.billing_month)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-bold text-slate-800">
                        {formatLKR(p.amount)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={p.status} />
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                        {formatColombo(p.created_at)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {p.status === 'pending' && (
                            <Button
                              size="sm"
                              variant="success"
                              loading={busy}
                              onClick={() => void setPayment(p, true)}
                            >
                              <Check size={14} />
                              Approve
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => void openReview(p)}
                          >
                            <Eye size={14} />
                            Review
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 xl:hidden">
            {(data?.rows ?? []).map((p) => (
              <article
                key={p.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-4">
                  <div className="min-w-0">
                    <h3 className="break-words font-bold text-slate-900">
                      {p.students?.profiles?.full_name ?? '—'}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Phone size={12} />
                      {p.students?.phone}
                    </p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>

                <div className="grid grid-cols-2 gap-3 p-4">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <BookOpen size={12} />
                      Course
                    </span>
                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                      {p.courses?.title}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <CalendarDays size={12} />
                      Billing month
                    </span>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {periodLabel(p.billing_year, p.billing_month)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-violet-50/70 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-violet-600">
                      <Wallet size={12} />
                      Amount
                    </span>
                    <p className="mt-1 text-base font-bold text-slate-900">
                      {formatLKR(p.amount)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Clock3 size={12} />
                      Recorded
                    </span>
                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {formatColombo(p.created_at)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 p-4">
                  <div className="flex gap-2">
                    {p.status === 'pending' && (
                      <Button
                        block
                        size="sm"
                        variant="success"
                        loading={busy}
                        onClick={() => void setPayment(p, true)}
                      >
                        <Check size={14} />
                        Approve
                      </Button>
                    )}
                    <Button
                      block
                      size="sm"
                      variant="secondary"
                      onClick={() => void openReview(p)}
                    >
                      <Eye size={14} />
                      Review
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={data?.count ?? 0}
            onPage={setPage}
          />
        </>
      )}

      {/* Create pending payment record (admin backfill) */}
      <Dialog
        open={createOpen}
        onClose={() => !createBusy && setCreateOpen(false)}
        title="Approve a payment — student course + month"
        wide
      >
        <div className="space-y-5">
          {createError && <Alert kind="error">{createError}</Alert>}

          {/* Step 1 — find the approved student */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <User size={16} className="text-violet-600" />
              1. Select the approved student
            </h3>

            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                void searchStudents()
              }}
            >
              <div className="relative flex-1">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  type="search"
                  placeholder="Search by phone number or name…"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  className="w-full pl-9"
                  aria-label="Search approved students"
                />
              </div>
              <Button type="submit" variant="secondary" loading={studentSearchBusy}>
                Search
              </Button>
            </form>

            {studentResults && studentResults.length > 0 && (
              <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                {studentResults.map((s) => {
                  const p = s.profiles as { full_name: string; email: string } | undefined
                  const active = selectedStudent?.user_id === s.user_id
                  return (
                    <button
                      key={s.user_id}
                      type="button"
                      onClick={() => setSelectedStudent(s)}
                      className={`flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left transition last:border-0 hover:bg-violet-50/60 ${active ? 'bg-violet-50' : ''}`}
                    >
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-600'}`}>
                        <User size={17} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-800">{p?.full_name ?? '—'}</p>
                        <p className="truncate text-xs text-slate-500">{s.phone}</p>
                      </div>
                      {active && <CheckCircle2 size={17} className="shrink-0 text-violet-600" />}
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          {/* Step 2 — course + billing month + expected fee */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <CalendarDays size={16} className="text-violet-600" />
              2. Course, billing month and expected fee
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <Select
                value={newCourseId}
                onChange={(e) => setNewCourseId(e.target.value)}
                className="w-full"
                aria-label="Course for the new payment"
              >
                <option value="">Select course…</option>
                {(courses ?? []).map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </Select>

              <Select
                value={newPeriod ?? ''}
                onChange={(e) => setNewPeriod(e.target.value)}
                className="w-full"
                aria-label="Billing month for the new payment"
              >
                <option value="">Select billing month…</option>
                {periods.map((p) => (
                  <option key={`${p.year}-${p.month}`} value={`${p.year}-${String(p.month).padStart(2, '0')}`}>
                    {periodLabel(p.year, p.month)}
                  </option>
                ))}
              </Select>

              <Field label="Reference note (optional)" htmlFor="newPayRef">
                <Input
                  id="newPayRef"
                  placeholder="e.g. paid at bank counter"
                  value={newReference}
                  onChange={(e) => setNewReference(e.target.value)}
                />
              </Field>

              <div className="flex items-end">
                <div className="w-full rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                    Expected monthly fee
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold tabular-nums text-emerald-800">
                    {selectedCourse ? formatLKR(selectedCourse.monthly_fee_lkr) : '—'}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs leading-5 text-slate-500">
              <strong className="text-slate-700">Approve payment</strong> creates the record (amount
              fixed to the course fee) and approves it in one step — the enrollment is activated
              automatically. <strong className="text-slate-700">Create pending only</strong> saves
              the record for later review.
            </p>
          </section>

          <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row">
            <Button variant="ghost" disabled={createBusy} onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              loading={createBusy}
              onClick={() => void createRecord(false)}
            >
              Create pending only
            </Button>
            <Button
              variant="success"
              loading={createBusy}
              onClick={() => void createRecord(true)}
            >
              <Check size={15} />
              Approve payment
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title="Review payment"
        wide
      >
        {reviewing && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-violet-100 bg-violet-50/70 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                <CreditCard size={21} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Payment verification</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Review the payment details before approving or rejecting.
                </p>
              </div>
            </div>

            <section className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800">Payment details</h3>

              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
                {[
                  ['Student', reviewing.students?.profiles?.full_name ?? '—'],
                  ['Phone', reviewing.students?.phone ?? '—'],
                  ['Course', reviewing.courses?.title ?? '—'],
                  ['Billing month', periodLabel(reviewing.billing_year, reviewing.billing_month)],
                  ['Amount', formatLKR(reviewing.amount)],
                  ['Reference note', reviewing.reference_note ?? '—'],
                  ['Marked sent at', formatColombo(reviewing.created_at)],
                  ['Record id', reviewing.id.slice(0, 8)],
                ].map(([k, v]) => (
                  <div key={k} className="min-w-0 rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {k}
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                      {v}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {studentHistory && studentHistory.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <History size={17} className="text-violet-600" />
                  <h3 className="text-sm font-bold text-slate-800">
                    Student history for this course
                  </h3>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[550px] text-left text-sm">
                      <thead className="border-b border-slate-200 bg-slate-50">
                        <tr className="text-xs font-semibold text-slate-500">
                          <th className="px-4 py-3">Month</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Reviewed</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {studentHistory.map((h) => (
                          <tr key={h.id}>
                            <td className="px-4 py-3 text-slate-700">
                              {periodLabel(h.billing_year, h.billing_month)}
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-800">
                              {formatLKR(h.amount)}
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={h.status} />
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-500">
                              {h.reviewed_at ? formatColombo(h.reviewed_at) : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-600" />
                <p className="text-xs leading-6 text-amber-800">
                  Confirm the bank transfer independently (bank app / statement) against the receipt the student
                  sent on WhatsApp, then choose below. Billing month: {periodLabel(reviewing.billing_year, reviewing.billing_month)} ·
                  approved revenue is reported per billing period, in Asia/Colombo time.
                  <br />
                  <strong>On approval the student's course enrollment is established automatically.</strong> A
                  rejected payment never unlocks anything.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row">
              <Button variant="ghost" onClick={() => setReviewing(null)}>
                <X size={15} />
                Cancel
              </Button>

              <Button
                variant="danger"
                loading={busy}
                onClick={() => void setPayment(reviewing, false)}
                disabled={reviewing.status === 'rejected'}
              >
                <XCircle size={15} />
                Reject
              </Button>

              <Button
                variant="success"
                loading={busy}
                onClick={() => void setPayment(reviewing, true)}
                disabled={reviewing.status === 'approved'}
              >
                <Check size={15} />
                Approve payment
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  )
}
