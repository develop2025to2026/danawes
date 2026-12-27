
import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Send,
  Wallet,
  CalendarDays,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ReceiptText,
  ArrowRight,
  MessageCircle,
} from 'lucide-react'
import { studentApi } from '../../lib/api/student'
import { useAsync } from '../../lib/useAsync'
import { useAuth } from '../../lib/auth'
import { StatusBadge, Button, Field, Input, Dialog, Alert, EmptyState } from '../../components/ui'
import { BankAccountCard } from '../../components/BankAccountCard'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { formatLKR, formatColombo, currentPeriod, periodLabel, colomboNow, periodOf } from '../../lib/billing'
import { whatsappLink } from '../../lib/identity'
import type { AppSettings, Course, Enrollment, Payment } from '../../lib/types'

interface PaymentsData {
  student: Awaited<ReturnType<typeof studentApi.getMyStudent>>
  enrollments: Enrollment[]
  payments: Payment[]
  settings: AppSettings
}

/** One row per enrolled course × recent billing months with the payment state. */
export function StudentPayments() {
  const { profile } = useAuth()
  const { data, loading, error, reload } = useAsync<PaymentsData>(async () => {
    const [student, enrollments, payments, settings] = await Promise.all([
      studentApi.getMyStudent(),
      studentApi.myEnrollments(),
      studentApi.myPayments(),
      studentApi.getSettings(),
    ])
    return { student, enrollments, payments, settings }
  }, [])

  const [payCourse, setPayCourse] = useState<{ course: Course | undefined; year: number; month: number } | null>(null)
  const [reference, setReference] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const now = colomboNow()
  const current = currentPeriod()

  const { rows, myPayments } = useMemo(() => {
    if (!data) return { rows: [], myPayments: [] as Payment[] }
    const byCoursePeriod = new Map<string, Payment>()
    for (const p of data.payments) byCoursePeriod.set(`${p.course_id}|${periodOf(p.billing_period)}`, p)
    const months = [now, previous(now), previous(previous(now))]
    const list = data.enrollments.flatMap((e) =>
      months.map((m) => {
        const periodKey = `${m.year}-${String(m.month).padStart(2, '0')}`
        const course = e.courses as Course | undefined
        return {
          course,
          year: m.year,
          month: m.month,
          periodKey: `${m.year}-${String(m.month).padStart(2, '0')}`,
          payment: byCoursePeriod.get(`${e.course_id}|${periodKey}`) ?? null,
          isCurrent: periodKey === current,
        }
      }),
    )
    list.sort((a, b) => b.periodKey.localeCompare(a.periodKey) || (a.course?.title ?? '').localeCompare(b.course?.title ?? ''))
    return { rows: list, myPayments: data.payments }
  }, [data, now, current])

  async function submitMarkSent(e: FormEvent) {
    e.preventDefault()
    if (!payCourse?.course) return
    setBusy(true)
    setFormError(null)
    try {
      await studentApi.markPaymentSent(
        payCourse.course.id,
        payCourse.year,
        payCourse.month,
        reference,
      )
      setPayCourse(null)
      setReference('')
      reload()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not record the payment.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingState label="Loading payments…" />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return null

  const deadlineNote = `before the ${data.settings.payment_deadline_day}th of ${periodLabel(now.year, now.month)}`

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <Wallet size={14} />
              Student Finance
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Monthly Payments
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Pay {deadlineNote}, send the receipt on WhatsApp, then mark the payment as sent here.
              The teacher verifies it and lessons unlock — nothing is unlocked by sending a message.
            </p>
          </div>
          <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm sm:flex">
            <ReceiptText size={38} strokeWidth={1.5} />
          </div>
        </div>
      </header>

      {/* Bank account details + WhatsApp receipt */}
      <div className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
        <div className="p-5 sm:p-6">
          <BankAccountCard />
          {data.settings.whatsapp_number && (
            <a
              href={whatsappLink(
                data.settings.whatsapp_number,
                [
                  `Hello Sir, I am ${profile?.full_name ?? ''} (${data.student?.phone ?? ''}).`,
                  'I have sent the monthly payment to the bank. Please verify it when you get time.',
                  'I will attach the bank receipt here in this chat.',
                ].join('\n'),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md"
            >
              <Send size={16} aria-hidden="true" />
              Open WhatsApp to send receipt
              <ArrowRight size={15} />
            </a>
          )}
        </div>
      </div>

      {data.enrollments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <EmptyState
            title="No enrollments yet"
            description="Select a course in My Courses, pay the bank and send your receipt on WhatsApp — the teacher establishes your enrollment when the payment is approved."
            action={
              <Link
                to="/student/courses"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition-all hover:from-violet-700 hover:to-indigo-700"
              >
                Go to My Courses
                <ArrowRight size={15} />
              </Link>
            }
          />
        </div>
      ) : (
        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Course payment status</h2>
              <p className="mt-1 text-sm text-slate-500">
                Review your recent monthly payments and verification status.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
              <CalendarDays size={14} className="text-violet-500" />
              Recent 3 months
            </span>
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-4">Course</th>
                    <th className="px-5 py-4">Billing month</th>
                    <th className="px-5 py-4">Fee</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r, i) => (
                    <tr
                      key={`${r.course?.id ?? 'unknown'}-${r.periodKey}-${i}`}
                      className="transition-colors hover:bg-violet-50/30"
                    >
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {r.course?.title ?? '—'}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        <div className="flex flex-wrap items-center gap-2">
                          {periodLabel(r.year, r.month)}
                          {r.isCurrent && (
                            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-700">
                              Current
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-semibold tabular-nums text-slate-800">
                        {formatLKR(r.course?.monthly_fee_lkr ?? 0)}
                      </td>
                      <td className="px-5 py-4">
                        {r.payment ? (
                          <StatusBadge status={r.payment.status} />
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500">
                            Not recorded
                          </span>
                        )}
                        {r.payment?.status === 'rejected' && r.payment.rejection_reason && (
                          <p className="mt-2 max-w-xs text-xs leading-5 text-rose-600">
                            {r.payment.rejection_reason}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {!r.payment ? (
                          <Button
                            size="sm"
                            onClick={() => setPayCourse({ course: r.course, year: r.year, month: r.month })}
                          >
                            Mark as sent
                          </Button>
                        ) : r.payment.status === 'pending' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600">
                            <Clock3 size={14} />
                            Awaiting verification
                          </span>
                        ) : r.payment.status === 'approved' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                            <CheckCircle2 size={14} />
                            Verified {r.payment.reviewed_at ? formatColombo(r.payment.reviewed_at) : ''}
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setPayCourse({ course: r.course, year: r.year, month: r.month })}
                          >
                            Correct &amp; resend
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-3 md:hidden">
            {rows.map((r, i) => (
              <article
                key={`${r.course?.id ?? 'unknown'}-${r.periodKey}-${i}`}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">{r.course?.title ?? '—'}</h3>
                    <p className="mt-1 text-xs text-slate-500">{periodLabel(r.year, r.month)}</p>
                  </div>
                  {r.isCurrent && (
                    <span className="shrink-0 rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-bold uppercase text-violet-700">
                      Current
                    </span>
                  )}
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500">Monthly fee</span>
                    <span className="font-bold tabular-nums text-slate-900">
                      {formatLKR(r.course?.monthly_fee_lkr ?? 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500">Payment status</span>
                    {r.payment ? (
                      <StatusBadge status={r.payment.status} />
                    ) : (
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500">
                        Not recorded
                      </span>
                    )}
                  </div>

                  {r.payment?.status === 'rejected' && r.payment.rejection_reason && (
                    <div className="rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-700">
                      {r.payment.rejection_reason}
                    </div>
                  )}

                  <div className="border-t border-slate-100 pt-3">
                    {!r.payment ? (
                      <Button
                        size="sm"
                        onClick={() => setPayCourse({ course: r.course, year: r.year, month: r.month })}
                      >
                        Mark as sent
                      </Button>
                    ) : r.payment.status === 'pending' ? (
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-amber-600">
                        <Clock3 size={14} />
                        Awaiting verification
                      </span>
                    ) : r.payment.status === 'approved' ? (
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-600">
                        <CheckCircle2 size={14} />
                        Verified {r.payment.reviewed_at ? formatColombo(r.payment.reviewed_at) : ''}
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setPayCourse({ course: r.course, year: r.year, month: r.month })}
                      >
                        Correct &amp; resend
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {myPayments.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ReceiptText size={19} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Payment history</h2>
              <p className="text-xs text-slate-500">Your previously recorded payments</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50/80">
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">Course</th>
                  <th className="px-5 py-3.5">Month</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Recorded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myPayments.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-violet-50/30">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {p.courses?.title ?? '—'}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {periodLabel(p.billing_year, p.billing_month)}
                    </td>
                    <td className="px-5 py-4 font-semibold tabular-nums text-slate-800">
                      {formatLKR(p.amount)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {formatColombo(p.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Dialog open={Boolean(payCourse)} onClose={() => setPayCourse(null)} title="Mark monthly payment as sent">
        <div className="mb-5 rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-violet-900">
            <Wallet size={17} />
            Payment instructions
          </div>
          <ol className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-violet-700 shadow-sm">1</span>
              <span>
                Transfer <strong className="text-slate-900">{formatLKR(payCourse?.course?.monthly_fee_lkr ?? 0)}</strong> to the bank account above.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-violet-700 shadow-sm">2</span>
              <span>Screenshot the receipt and send it on WhatsApp.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-violet-700 shadow-sm">3</span>
              <span>Come back and mark it as sent so the teacher knows to verify it.</span>
            </li>
          </ol>
        </div>

        <form onSubmit={submitMarkSent} className="space-y-4">
          {formError && <Alert kind="error">{formError}</Alert>}

          <Field
            label="Reference (optional)"
            htmlFor="payRef"
            hint="e.g. bank reference, last 4 digits or your receipt number"
          >
            <Input
              id="payRef"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. Ref 88213"
            />
          </Field>

          <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <p className="text-xs leading-5 text-amber-800">
              Deadline for this month: {deadlineNote}. Billing time zone: Asia/Colombo. The recorded amount
              matches the course fee and cannot be changed by students.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => setPayCourse(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              <span className="inline-flex items-center gap-2">
                <MessageCircle size={16} />
                I have sent the receipt
              </span>
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}

function previous(m: { year: number; month: number }): { year: number; month: number } {
  return m.month === 1 ? { year: m.year - 1, month: 12 } : { year: m.year, month: m.month - 1 }
}
