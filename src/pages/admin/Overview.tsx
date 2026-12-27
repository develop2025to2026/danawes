
import { Link } from 'react-router-dom'
import {
  Users,
  BookOpen,
  CreditCard,
  Wallet,
  CalendarDays,
  Clock3,
  ArrowRight,
  Video,
  ClipboardList,
  UserCheck,
  FileCheck,
  TrendingUp,
} from 'lucide-react'
import { useAsync } from '../../lib/useAsync'
import { StatCard, StatusBadge } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { formatLKR, formatColombo, currentPeriod, colomboNow, periodLabel } from '../../lib/billing'
import { ensureConfigured, supabase } from '../../lib/supabase'

async function count(table: string, filters: Record<string, unknown> = {}): Promise<number> {
  ensureConfigured()
  let q = supabase.from(table).select('*', { count: 'exact', head: true })
  for (const [col, val] of Object.entries(filters)) q = q.eq(col, val)
  const { count } = await q
  return count ?? 0
}

export function AdminOverview() {
  const { data, loading, error, reload } = useAsync(async () => {
    const period = currentPeriod()
    const [y, m] = period.split('-')
    const [
      totalStudents,
      pendingStudents,
      activeCourses,
      pendingPayments,
      pendingSubmissions,
      studentsEnrollments,
      approvedPayments,
      upcomingLive,
    ] = await Promise.all([
      count('students'),
      count('students', { status: 'pending' }),
      count('courses', { is_active: true }),
      count('payments', { status: 'pending' }),
      count('submissions', { status: 'pending' }),
      count('enrollments', { status: 'active' }),
      supabase
        .from('payments')
        .select('amount, billing_period')
        .eq('status', 'approved')
        .gte('billing_period', `${period}-01`)
        .then(({ data: rows }) => ({
          revenue: Number((rows ?? []).reduce((s, r) => s + Number((r as { amount: string }).amount), 0)),
          rows: (rows ?? []) as Array<{ amount: string; billing_period: string }>,
        })),
      supabase
        .from('live_classes')
        .select('id, title, courses ( title ), scheduled_start')
        .gt('scheduled_end', new Date().toISOString())
        .eq('is_active', true)
        .order('scheduled_start', { ascending: true })
        .then(({ data: rows }) => (rows ?? []) as unknown as Array<{ id: string; title: string; courses: { title: string } | null; scheduled_start: string }>),
    ])
    return {
      totalStudents,
      pendingStudents,
      activeCourses,
      pendingPayments,
      pendingSubmissions,
      studentsEnrollments,
      revenue: approvedPayments.revenue,
      revenueRows: approvedPayments.rows,
      upcomingLive,
      period,
      year: Number(y),
      month: Number(m),
    }
  }, [])

  if (loading) return <LoadingState label="Loading dashboard…" />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return null

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <TrendingUp size={14} />
              Administration
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Teacher Dashboard
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Live figures from {periodLabel(data.year, data.month)} (billing period · Asia/Colombo timezone).
            </p>
          </div>
          <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm sm:flex">
            <ClipboardList size={38} strokeWidth={1.5} />
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Overview</h2>
          <p className="mt-1 text-sm text-slate-500">Your current LMS activity and performance.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="group overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between px-5 pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Users size={21} />
              </div>
              <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-violet-700">
                Students
              </span>
            </div>
            <div className="px-5 pb-5 pt-3">
              <StatCard
                label="Total students"
                value={data.totalStudents}
                sub={data.pendingStudents > 0 ? `${data.pendingStudents} pending approval` : 'No pending approvals'}
              />
            </div>
          </div>

          <div className="group overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between px-5 pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <BookOpen size={21} />
              </div>
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                Courses
              </span>
            </div>
            <div className="px-5 pb-5 pt-3">
              <StatCard
                label="Active courses"
                value={data.activeCourses}
                sub={`${data.studentsEnrollments} active enrollments`}
              />
            </div>
          </div>

          <div className="group overflow-hidden rounded-2xl border border-amber-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between px-5 pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <CreditCard size={21} />
              </div>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                Reviews
              </span>
            </div>
            <div className="px-5 pb-5 pt-3">
              <StatCard
                label="Payment reviews pending"
                value={data.pendingPayments}
                sub={data.pendingPayments > 0 ? 'Action needed' : 'Up to date'}
              />
            </div>
          </div>

          <div className="group overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between px-5 pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Wallet size={21} />
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                Revenue
              </span>
            </div>
            <div className="px-5 pb-5 pt-3">
              <StatCard
                label={`Approved revenue · ${colomboNow().month}/${colomboNow().year}`}
                value={formatLKR(data.revenue)}
                sub={`${data.revenueRows.length} approved payments`}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Video size={19} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">Upcoming live classes</h2>
                <p className="mt-0.5 text-xs text-slate-500">Scheduled teaching sessions</p>
              </div>
            </div>
            <Link
              to="/admin/live"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-50"
            >
              Manage
              <ArrowRight size={14} />
            </Link>
          </div>

          {data.upcomingLive.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <CalendarDays size={23} />
              </div>
              <p className="text-sm font-semibold text-slate-700">No upcoming live classes</p>
              <p className="mt-1 text-xs text-slate-500">No upcoming live classes are scheduled.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.upcomingLive.slice(0, 5).map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-violet-50/30">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Video size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{l.title}</p>
                      <p className="mt-1 truncate text-xs text-slate-500">{l.courses?.title}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <Clock3 size={13} className="text-violet-500" />
                      {formatColombo(l.scheduled_start)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <ClipboardList size={19} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">Work queue</h2>
                <p className="mt-0.5 text-xs text-slate-500">Items requiring your attention</p>
              </div>
            </div>
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-50"
            >
              Reports
              <ArrowRight size={14} />
            </Link>
          </div>

          <ul className="divide-y divide-slate-100">
            <li className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-violet-50/30">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <UserCheck size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Registrations to approve</p>
                  <p className="mt-0.5 text-xs text-slate-500">New student accounts</p>
                </div>
              </div>
              <StatusBadge status="pending">{String(data.pendingStudents)}</StatusBadge>
            </li>

            <li className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-violet-50/30">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <CreditCard size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Payments to verify</p>
                  <p className="mt-0.5 text-xs text-slate-500">Monthly payment requests</p>
                </div>
              </div>
              <StatusBadge status="pending">{String(data.pendingPayments)}</StatusBadge>
            </li>

            <li className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-violet-50/30">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <FileCheck size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Papers to review</p>
                  <p className="mt-0.5 text-xs text-slate-500">Student assignment submissions</p>
                </div>
              </div>
              <StatusBadge status="pending">{String(data.pendingSubmissions)}</StatusBadge>
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}
