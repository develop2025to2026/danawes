
import { useState, type FormEvent } from 'react'
import {
  BarChart3,
  CalendarDays,
  Wallet,
  CheckCircle2,
  BookOpen,
  TrendingUp,
  FileText,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react'
import { useAsync } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import { Button, Select } from '../../components/ui'
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/PageState'
import { formatLKR, currentPeriod, recentPeriods, periodLabel } from '../../lib/billing'
import { ensureConfigured, supabase } from '../../lib/supabase'

export function AdminReports() {
  const [from, setFrom] = useState(currentPeriod())
  const [to, setTo] = useState(currentPeriod())
  const [submitted, setSubmitted] = useState<{ from: string; to: string }>({
    from: currentPeriod(),
    to: currentPeriod(),
  })

  const { data, loading, error, reload } = useAsync(
    async () => {
      const revenue = await adminApi.approvedRevenue(submitted.from, submitted.to)
      // Governance totals (approved payments count in range)
      ensureConfigured()
      const { count } = await supabase
        .from('payments')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'approved')
        .gte('billing_period', `${submitted.from}-01`)
        .lte('billing_period', `${submitted.to}-01`)
      return { revenue, approvedCount: count ?? 0 }
    },
    [submitted],
  )

  const months = recentPeriods(12)
  const periodOptions = months.map((p) => (
    <option key={`${p.year}-${p.month}`} value={`${p.year}-${String(p.month).padStart(2, '0')}`}>
      {periodLabel(p.year, p.month)}
    </option>
  ))

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitted({ from, to })
  }

  if (loading) return <LoadingState label="Building the report…" />
  if (error) return <ErrorState message={error} onRetry={reload} />

  const rows = data?.revenue ?? []
  const total = rows.reduce((s, r) => s + r.total, 0)

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <ShieldCheck size={14} />
              Financial Overview
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Reports
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              View approved revenue by course and billing month. Only payments with approved status are counted.
              Each payment is counted once per student, course and month.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <BarChart3 size={30} strokeWidth={1.5} />
          </div>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Wallet size={21} />
            </div>
            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
              Total revenue
            </span>
          </div>

          <p className="mt-5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {formatLKR(total)}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Approved revenue for selected period
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={21} />
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Verified
            </span>
          </div>

          <p className="mt-5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {data?.approvedCount ?? 0}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Approved payment records
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Report period</h2>
          <p className="mt-1 text-sm text-slate-500">
            Select the billing period to generate your revenue report.
          </p>
        </div>

        <form
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          onSubmit={onSubmit}
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
            <label className="block text-sm">
              <span className="mb-2 flex items-center gap-2 font-semibold text-slate-700">
                <CalendarDays size={15} className="text-violet-600" />
                From month
              </span>
              <Select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full"
              >
                {periodOptions}
              </Select>
            </label>

            <label className="block text-sm">
              <span className="mb-2 flex items-center gap-2 font-semibold text-slate-700">
                <CalendarDays size={15} className="text-violet-600" />
                To month
              </span>
              <Select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full"
              >
                {periodOptions}
              </Select>
            </label>

            <Button type="submit" block>
              <BarChart3 size={16} />
              Run report
              <ArrowRight size={15} />
            </Button>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-violet-50/70 p-3">
            <FileText size={15} className="mt-0.5 shrink-0 text-violet-600" />
            <p className="text-xs leading-5 text-violet-800">
              Reports include only approved payments within the selected billing period.
              Billing periods use Asia/Colombo time.
            </p>
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Revenue breakdown</h2>
            <p className="mt-1 text-sm text-slate-500">
              Course-wise approved payment summary
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600">
            <TrendingUp size={14} className="text-emerald-600" />
            {periodLabel(
              Number(submitted.to.split('-')[0]),
              Number(submitted.to.split('-')[1]),
            )}
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <EmptyState
              title="No approved revenue in this range"
              description="Once payments are verified as approved they appear in this report (billing period in Asia/Colombo)."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/80">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-4">Course</th>
                      <th className="px-5 py-4">Billing month</th>
                      <th className="px-5 py-4">Approved payments</th>
                      <th className="px-5 py-4 text-right">Revenue (LKR)</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {rows.map((r) => (
                      <tr key={r.course_id} className="transition-colors hover:bg-violet-50/30">
                        <td className="px-5 py-4">
                          <span className="flex items-center gap-2 font-semibold text-slate-800">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                              <BookOpen size={16} />
                            </span>
                            {r.course}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {periodLabel(
                            Number(r.period.split('-')[0]),
                            Number(r.period.split('-')[1]),
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 size={13} />
                            {r.count}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right font-bold text-slate-900">
                          {formatLKR(r.total)}
                        </td>
                      </tr>
                    ))}

                    <tr className="bg-gradient-to-r from-violet-50 to-indigo-50">
                      <td className="px-5 py-4 font-bold text-slate-900" colSpan={2}>
                        Total ({data?.approvedCount ?? 0} payments)
                      </td>
                      <td />
                      <td className="px-5 py-4 text-right text-base font-bold text-violet-700">
                        {formatLKR(total)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-3 md:hidden">
              {rows.map((r) => (
                <article
                  key={r.course_id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <BookOpen size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="break-words font-bold text-slate-900">
                        {r.course}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {periodLabel(
                          Number(r.period.split('-')[0]),
                          Number(r.period.split('-')[1]),
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[11px] font-medium text-slate-500">
                        Approved payments
                      </p>
                      <p className="mt-1 text-lg font-bold text-slate-800">
                        {r.count}
                      </p>
                    </div>

                    <div className="rounded-xl bg-violet-50 p-3">
                      <p className="text-[11px] font-medium text-violet-600">
                        Revenue
                      </p>
                      <p className="mt-1 break-words text-base font-bold text-violet-800">
                        {formatLKR(r.total)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}

              <div className="rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 to-indigo-50 p-4">
                <p className="text-xs font-semibold text-violet-700">
                  Total ({data?.approvedCount ?? 0} payments)
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {formatLKR(total)}
                </p>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
