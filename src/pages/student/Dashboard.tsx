
import { useMemo, useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  MessageCircle,
  History,
  CreditCard,
  XCircle,
  BadgeCheck,
  UserRound,
  LogOut,
  GraduationCap,
  LayoutDashboard,
  Wallet,
  ChevronRight,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  Menu,
  X,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { studentApi } from '../../lib/api/student'
import { useAsync } from '../../lib/useAsync'
import { useAuth } from '../../lib/auth'
import { StatusBadge, Button, Alert, EmptyState } from '../../components/ui'
import { BankAccountCard } from '../../components/BankAccountCard'
import { PaidCourseCard } from '../../components/PaidCourseCard'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { formatLKR, colomboNow, periodLabel, formatColombo } from '../../lib/billing'
import { paymentReceiptText, whatsappLink } from '../../lib/identity'
import type { AppSettings, Course, Enrollment, Payment, Student } from '../../lib/types'

interface DashboardData {
  student: Student | null
  all: Course[]
  my: Enrollment[]
  payments: Payment[]
  settings: AppSettings
}

const TABS = [
  { id: 'mine', label: 'My Courses', icon: BookOpen },
  { id: 'pay', label: 'Payments', icon: CreditCard },
  { id: 'history', label: 'Payment History', icon: History },
] as const

type TabId = (typeof TABS)[number]['id']

export function StudentDashboard() {
  const { profile, logout } = useAuth()
  const navigate = useNavigate()

  const { data, loading, error, reload } = useAsync<DashboardData>(async () => {
    const [student, all, my, payments, settings] = await Promise.all([
      studentApi.getMyStudent(),
      studentApi.listCourses(),
      studentApi.myEnrollments(),
      studentApi.myPayments(),
      studentApi.getSettings(),
    ])

    return { student, all, my, payments, settings }
  }, [])

  const [tab, setTab] = useState<TabId>('mine')
  const [busyCourse, setBusyCourse] = useState<string | null>(null)
  const [sentCourse, setSentCourse] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const now = colomboNow()
  const teacherName = data?.settings.whatsapp_display?.trim() || 'Learn with Manusha'

  const currentPaymentByCourse = useMemo(() => {
    if (!data) return new Map<string, Payment>()

    const map = new Map<string, Payment>()

    for (const payment of data.payments) {
      if (
        payment.billing_year === now.year &&
        payment.billing_month === now.month
      ) {
        map.set(payment.course_id, payment)
      }
    }

    return map
  }, [data, now])

  const paidCourses = useMemo(() => {
    if (!data) return []
    return data.my.filter((enrollment) => enrollment.courses)
  }, [data])

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  async function sendReceipt(course: Course) {
    setActionError(null)
    setSentCourse(null)

    if (!data?.settings.whatsapp_number) {
      setActionError(
        'The WhatsApp contact is not published yet. Please contact the teacher directly.',
      )
      return
    }

    if (!profile) {
      setActionError('Your session has expired. Please log in again.')
      return
    }

    setBusyCourse(course.id)

    try {
      const existing = currentPaymentByCourse.get(course.id)

      if (!existing || existing.status === 'rejected') {
        await studentApi.markPaymentSent(course.id, now.year, now.month, '')
      }

      const link = whatsappLink(
        data.settings.whatsapp_number,
        paymentReceiptText(
          profile.full_name,
          data.student?.phone ?? '',
          course.title,
          now.year,
          now.month,
          course.monthly_fee_lkr,
        ),
      )

      window.open(link, '_blank', 'noopener,noreferrer')
      setSentCourse(course.id)
      reload()
    } catch (e) {
      setActionError(
        e instanceof Error ? e.message : 'Could not record the payment.',
      )
    } finally {
      setBusyCourse(null)
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-violet-100 bg-white p-8 shadow-sm">
        <LoadingState label="Loading your dashboard…" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-violet-100 bg-white p-8 shadow-sm">
        <ErrorState message={error} onRetry={reload} />
      </div>
    )
  }

  if (!data) return null

  const approved = data.student?.status === 'approved'
  const fullName = profile?.full_name ?? 'Student'
  const nameParts = fullName.split(' ')
  const initials =
    (nameParts[0]?.[0] ?? '?') + (nameParts[1]?.[0] ?? '')

  const wa = data.settings.whatsapp_number
    ? whatsappLink(
        data.settings.whatsapp_number,
        'Hello Sir, I have a question about my class payment.',
      )
    : null

  const pendingPayments = data.payments.filter(
    (payment) => payment.status === 'pending',
  ).length

  const approvedPayments = data.payments.filter(
    (payment) => payment.status === 'approved',
  ).length

  function changeTab(nextTab: TabId) {
    setTab(nextTab)
    setMobileMenuOpen(false)
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] pb-20 lg:pb-8">

      <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[270px_minmax(0,1fr)]">

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-5 lg:h-[calc(100vh-40px)] lg:min-h-[650px]">

          <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-violet-100/80 bg-white shadow-[0_8px_30px_rgba(30,41,59,0.04)]">

            {/* Brand */}
            <div className="flex items-center gap-3 border-b border-violet-50 px-5 py-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-200">
                <GraduationCap size={23} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold tracking-tight text-ink-900">
                  Learn with Manusha
                </p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-violet-600">
                  Student Portal
                </p>
              </div>
            </div>

            {/* Student profile */}
            <div className="mx-4 mt-5 rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50/70 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-sm font-extrabold text-white shadow-sm">
                  {initials}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-ink-900">
                    {fullName}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-ink-500">
                    {data.student?.phone ?? 'Student Account'}
                  </p>
                </div>
              </div>

              <div className="mt-3 border-t border-violet-100 pt-3">
                {approved ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700">
                    <BadgeCheck size={12} />
                    Verified Student
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-extrabold text-amber-700">
                    <Clock3 size={12} />
                    Approval Pending
                  </span>
                )}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 px-4 py-6">
              <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.15em] text-ink-400">
                Workspace
              </p>

              <nav className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => changeTab('mine')}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-bold transition-all ${
                    tab === 'mine'
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-200'
                      : 'text-ink-500 hover:bg-violet-50 hover:text-violet-700'
                  }`}
                >
                  <LayoutDashboard size={18} />
                  <span className="flex-1">My Courses</span>
                  <ChevronRight
                    size={15}
                    className={tab === 'mine' ? 'opacity-100' : 'opacity-40'}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => changeTab('pay')}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-bold transition-all ${
                    tab === 'pay'
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-200'
                      : 'text-ink-500 hover:bg-violet-50 hover:text-violet-700'
                  }`}
                >
                  <Wallet size={18} />
                  <span className="flex-1">Monthly Payments</span>
                  <ChevronRight
                    size={15}
                    className={tab === 'pay' ? 'opacity-100' : 'opacity-40'}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => changeTab('history')}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-bold transition-all ${
                    tab === 'history'
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-200'
                      : 'text-ink-500 hover:bg-violet-50 hover:text-violet-700'
                  }`}
                >
                  <History size={18} />
                  <span className="flex-1">Payment History</span>
                  <ChevronRight
                    size={15}
                    className={tab === 'history' ? 'opacity-100' : 'opacity-40'}
                  />
                </button>
              </nav>

              <div className="my-6 border-t border-violet-100" />

              <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.15em] text-ink-400">
                Account
              </p>

              <nav className="space-y-1.5">
                <Link
                  to="/student/profile"
                  className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold text-ink-500 transition-all hover:bg-violet-50 hover:text-violet-700"
                >
                  <UserRound size={18} />
                  Edit Profile
                  <ArrowUpRight size={14} className="ml-auto opacity-50" />
                </Link>

                <Link
                  to="/"
                  className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold text-ink-500 transition-all hover:bg-violet-50 hover:text-violet-700"
                >
                  <GraduationCap size={18} />
                  Main Website
                  <ArrowUpRight size={14} className="ml-auto opacity-50" />
                </Link>
              </nav>
            </div>

            {/* Sidebar footer */}
            <div className="border-t border-violet-50 p-4">
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-3 flex items-center gap-3 rounded-xl bg-emerald-50 px-3 py-3 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100"
                >
                  <MessageCircle size={18} />
                  Contact Teacher
                  <ArrowUpRight size={14} className="ml-auto" />
                </a>
              )}

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold text-rose-600 transition-all hover:bg-rose-50"
              >
                <LogOut size={18} />
                Sign Out
              </button>

              <p className="mt-3 text-center text-[10px] text-ink-400">
                Learn with Manusha · Student Portal
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 space-y-6">

          {/* Top Header */}
          <header className="flex items-center justify-between gap-3 rounded-2xl border border-violet-100/80 bg-white px-4 py-3 shadow-[0_4px_18px_rgba(30,41,59,0.03)] sm:px-6 sm:py-4">
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-violet-600">
                Student Workspace
              </p>
              <h1 className="mt-0.5 truncate text-lg font-extrabold tracking-tight text-ink-900 sm:text-xl">
                {tab === 'mine'
                  ? 'My Learning'
                  : tab === 'pay'
                    ? 'Monthly Payments'
                    : 'Payment History'}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/student/profile"
                aria-label="Edit profile"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-100 bg-white text-violet-600 transition-colors hover:bg-violet-50"
              >
                <UserRound size={18} />
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label="Toggle navigation"
                aria-expanded={mobileMenuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-100 bg-white text-violet-600 transition-colors hover:bg-violet-50 lg:hidden"
              >
                {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>
          </header>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="grid grid-cols-1 gap-2 rounded-2xl border border-violet-100 bg-white p-3 shadow-sm lg:hidden">
              {TABS.map((item) => {
                const Icon = item.icon

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => changeTab(item.id)}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                      tab === item.id
                        ? 'bg-violet-600 text-white'
                        : 'text-ink-600 hover:bg-violet-50'
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                )
              })}

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-rose-600 hover:bg-rose-50"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          )}

          {/* Welcome Banner */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-600 p-5 text-white shadow-[0_12px_30px_rgba(109,40,217,0.18)] sm:p-7 lg:p-8">
            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
            <div className="pointer-events-none absolute -bottom-24 right-1/4 h-52 w-52 rounded-full bg-indigo-400/20 blur-3xl" />

            <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-violet-100">
                  Welcome Back
                </p>

                <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Hello, {nameParts[0]}!
                </h2>

                <p className="mt-2 max-w-lg text-sm leading-6 text-violet-100">
                  Welcome to your learning space. Access your courses, manage
                  monthly payments and keep track of your learning journey.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white">
                    <CalendarDays size={12} />
                    {periodLabel(now.year, now.month)}
                  </span>

                  {approved ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1.5 text-[10px] font-bold text-white">
                      <BadgeCheck size={12} />
                      Account Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 px-3 py-1.5 text-[10px] font-bold text-white">
                      <Clock3 size={12} />
                      Approval Pending
                    </span>
                  )}
                </div>
              </div>

              <div className="hidden shrink-0 items-center justify-center sm:flex">
                <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/20 bg-white/10 shadow-inner backdrop-blur-sm">
                  <GraduationCap size={58} strokeWidth={1.4} />
                </div>
              </div>
            </div>
          </section>

          {/* Alerts */}
          {data.student?.status !== 'approved' && (
            <Alert kind="info">
              Your account is still waiting for the teacher's approval, so payments are not
              available yet. The VERIFIED badge appears here once the teacher approves your account.
            </Alert>
          )}

          {actionError && <Alert kind="error">{actionError}</Alert>}

          {sentCourse && (
            <Alert kind="success">
              WhatsApp opened — send the message and <strong>attach your bank receipt</strong> in that chat.
              Your payment is <strong>not verified</strong> until the teacher approves it, and the course
              appears in <em>My Courses</em> only after that.
            </Alert>
          )}

          {/* Overview Stats */}
          <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-[0_4px_18px_rgba(30,41,59,0.03)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-ink-500">My Courses</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <BookOpen size={17} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink-900">
                {paidCourses.length}
              </p>
              <p className="mt-1 text-[10px] font-medium text-ink-400">
                Active enrollments
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-[0_4px_18px_rgba(30,41,59,0.03)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-ink-500">Payments</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <CreditCard size={17} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink-900">
                {data.payments.length}
              </p>
              <p className="mt-1 text-[10px] font-medium text-ink-400">
                Recorded transactions
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-[0_4px_18px_rgba(30,41,59,0.03)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-ink-500">Approved</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={17} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink-900">
                {approvedPayments}
              </p>
              <p className="mt-1 text-[10px] font-medium text-ink-400">
                Approved payments
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-[0_4px_18px_rgba(30,41,59,0.03)] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-ink-500">Pending</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Clock3 size={17} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-ink-900">
                {pendingPayments}
              </p>
              <p className="mt-1 text-[10px] font-medium text-ink-400">
                Awaiting review
              </p>
            </div>
          </section>

          {/* My Courses */}
          {tab === 'mine' && (
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-violet-600">
                    Your Learning
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">
                    Continue Learning
                  </h2>
                  <p className="mt-1 text-sm text-ink-500">
                    Your verified and active courses are shown here.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => changeTab('pay')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 transition-colors hover:text-indigo-700"
                >
                  View Payments
                  <ChevronRight size={15} />
                </button>
              </div>

              {paidCourses.length === 0 ? (
                <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
                  <EmptyState
                    title="No paid courses yet"
                    description="Open the Payments section, pay the monthly fee to the bank and send your receipt on WhatsApp — the course appears here after the teacher verifies it."
                    action={
                      <Button
                        variant="secondary"
                        icon={<CreditCard size={15} />}
                        onClick={() => changeTab('pay')}
                      >
                        View Payment Options
                      </Button>
                    }
                  />
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {paidCourses.map((enrollment) => (
                    <PaidCourseCard
                      key={enrollment.course_id}
                      courseId={enrollment.course_id}
                      title={enrollment.courses?.title ?? 'Untitled course'}
                      teacherName={teacherName}
                      gradeLabel={enrollment.courses?.grade_label ?? ''}
                      fee={enrollment.courses?.monthly_fee_lkr ?? ''}
                      payment={currentPaymentByCourse.get(enrollment.course_id)}
                    />
                  ))}
                </div>
              )}

              {/* Account information */}
              <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <ShieldCheck size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-extrabold text-ink-900">
                      Your Student Account
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-ink-500">
                      Keep your contact details up to date so your teacher can
                      contact you when necessary.
                    </p>
                    <Link
                      to="/student/profile"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:text-indigo-700"
                    >
                      Manage Profile
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Payments */}
          {tab === 'pay' && (
            <section className="space-y-5">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-violet-600">
                  Monthly Billing
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">
                  Manage Your Payments
                </h2>
                <p className="mt-1 text-sm text-ink-500">
                  View bank details and submit your monthly course payment receipt.
                </p>
              </div>

              <BankAccountCard />

              <div className="flex items-start gap-3 rounded-2xl border border-violet-100 bg-violet-50/60 p-4">
                <CalendarDays size={17} className="mt-0.5 shrink-0 text-violet-600" />
                <div>
                  <p className="text-xs font-extrabold text-ink-800">
                    Monthly Payment Deadline
                  </p>
                  <p className="mt-1 text-xs leading-5 text-ink-500">
                    Payment should be completed before the {data.settings.payment_deadline_day}th of{' '}
                    {periodLabel(now.year, now.month)} (billing time zone: Asia/Colombo).
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
                <div className="border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50/60 px-5 py-4">
                  <h3 className="text-sm font-extrabold text-ink-900">
                    Available Courses
                  </h3>
                  <p className="mt-1 text-xs text-ink-500">
                    Choose the course for your monthly payment.
                  </p>
                </div>

                {data.all.map((course) => {
                  const payment = currentPaymentByCourse.get(course.id)
                  const paidCurrent = payment?.status === 'approved'
                  const pendingCurrent = payment?.status === 'pending'

                  return (
                    <div
                      key={course.id}
                      className="flex flex-col gap-4 border-b border-violet-50 p-4 last:border-b-0 sm:flex-row sm:items-center sm:px-5"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                          <BookOpen size={19} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-extrabold text-ink-900">
                            {course.title}
                          </h3>
                          {course.grade_label && (
                            <p className="mt-1 text-xs text-ink-500">
                              {course.grade_label}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:block sm:text-right">
                        <p className="text-sm font-extrabold tabular-nums text-ink-900">
                          {formatLKR(course.monthly_fee_lkr)}
                        </p>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                          Per Month
                        </p>
                      </div>

                      <div className="sm:min-w-[220px] sm:text-right">
                        {!approved ? (
                          <span className="flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-500">
                            <ShieldCheck size={14} />
                            Account approval required
                          </span>
                        ) : paidCurrent ? (
                          <span className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                            <CheckCircle2 size={14} />
                            Verified for {periodLabel(now.year, now.month)}
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant={pendingCurrent ? 'secondary' : 'primary'}
                            icon={<MessageCircle size={14} />}
                            loading={busyCourse === course.id}
                            onClick={() => void sendReceipt(course)}
                          >
                            {pendingCurrent
                              ? 'Send receipt again'
                              : 'Send receipt via WhatsApp'}
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {wa && (
                <div className="flex items-center gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 py-3">
                  <MessageCircle size={15} className="shrink-0 text-emerald-600" />
                  <p className="text-xs text-ink-600">
                    Teacher’s WhatsApp: +{data.settings.whatsapp_number.replace(/[^0-9]/g, '')}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Payment History */}
          {tab === 'history' && (
            <section className="space-y-5">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-violet-600">
                  Transaction Records
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">
                  Payment History
                </h2>
                <p className="mt-1 text-sm text-ink-500">
                  Review your previous monthly payment records and their status.
                </p>
              </div>

              {data.payments.length === 0 ? (
                <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
                  <EmptyState
                    title="No payments recorded yet"
                    description="Recorded payments appear here once you pay and mark the receipt as sent. Nothing is verified by sending a message."
                    action={
                      <Button
                        variant="secondary"
                        icon={<CreditCard size={15} />}
                        onClick={() => changeTab('pay')}
                      >
                        View Payment Options
                      </Button>
                    }
                  />
                </div>
              ) : (
                <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50/60 px-5 py-4">
                    <div>
                      <h3 className="text-sm font-extrabold text-ink-900">
                        Your Transactions
                      </h3>
                      <p className="mt-0.5 text-xs text-ink-500">
                        All recorded course payments
                      </p>
                    </div>

                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-violet-700 shadow-sm">
                      {data.payments.length} Records
                    </span>
                  </div>

                  {data.payments.map((payment) => (
                    <article
                      key={payment.id}
                      className="flex flex-col gap-3 border-b border-violet-50 p-4 last:border-b-0 sm:flex-row sm:items-center sm:px-5"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                          <History size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-extrabold text-ink-900">
                            {payment.courses?.title ?? 'Course'}
                          </h3>

                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-500">
                            <span className="font-bold text-violet-700">
                              {periodLabel(payment.billing_year, payment.billing_month)}
                            </span>

                            <span aria-hidden="true">·</span>

                            <span className="font-semibold tabular-nums">
                              {formatLKR(payment.amount)}
                            </span>

                            {payment.reviewed_at && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {payment.status === 'rejected' ? 'rejected' : 'reviewed'}{' '}
                                  {formatColombo(payment.reviewed_at)}
                                </span>
                              </>
                            )}
                          </p>

                          {payment.rejection_reason && (
                            <p className="mt-2 flex items-start gap-1.5 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700">
                              <XCircle size={14} className="mt-0.5 shrink-0" />
                              {payment.rejection_reason}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <StatusBadge status={payment.status} />
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="rounded-2xl border border-violet-100 bg-violet-50/50 p-4">
                <p className="text-xs leading-5 text-ink-500">
                  Want to mark a receipt as sent again or read the full payment guide? Use the{' '}
                  <Link
                    to="/student/payments"
                    className="font-bold text-violet-700 underline underline-offset-2 hover:text-indigo-700"
                  >
                    Monthly Payments page
                  </Link>
                  .
                </p>
              </div>
            </section>
          )}

          {/* Footer */}
          <footer className="flex flex-col items-center justify-between gap-2 border-t border-violet-100 pt-5 text-center sm:flex-row sm:text-left">
            <p className="text-[11px] text-ink-400">
              © {now.year} Learn with Manusha. All rights reserved.
            </p>

            <Link
              to="/"
              className="text-xs font-semibold text-violet-600 transition-colors hover:text-indigo-700"
            >
              Visit Main Website
            </Link>
          </footer>
        </main>
      </div>
    </div>
  )
}
