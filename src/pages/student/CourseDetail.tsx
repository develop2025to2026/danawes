import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock3,
  ExternalLink,
  Folder,
  GraduationCap,
  Lock,
  MessageCircle,
  MonitorPlay,
  Play,
  Radio,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { studentApi } from '../../lib/api/student'
import { publicApi } from '../../lib/api/public'
import { useAsync } from '../../lib/useAsync'
import { useAuth } from '../../lib/auth'
import { Dialog, Alert, EmptyState } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { youtubeEmbedUrl, cn } from '../../lib/utils'
import {
  MONTH_SHORT,
  colomboNow,
  currentPeriod,
  periodLabel,
  periodOf,
} from '../../lib/billing'
import { paymentReceiptText, whatsappLink } from '../../lib/identity'
import type {
  AppSettings,
  Assignment,
  Course,
  Lesson,
  LiveClass,
  Payment,
  QuestionPaper,
  Student,
  Tute,
} from '../../lib/types'

interface DetailData {
  course: Course
  settings: AppSettings
  student: Student | null
  payments: Payment[]
  lessons: Lesson[]
  live: LiveClass[]
  assignments: Assignment[]
  papers: QuestionPaper[]
  tutes: Tute[]
}

/**
 * Content filter categories for the monthly feed. "Recordings" replays the
 * same recorded lessons (the schema stores recorded video only in `lessons`);
 * "Drive" covers question papers + tutes (the only drive_url tables).
 */
type Pill = 'all' | 'live' | 'recordings' | 'assignments' | 'drive'

/** Screenshot-style fee: "LKR 3200.00". */
function feeLabel(fee: string | number): string {
  const n = typeof fee === 'string' ? Number(fee) : (fee ?? 0)
  return `LKR ${Number.isFinite(n) ? n.toFixed(2) : '0.00'}`
}

/** Real YouTube preview image for a lesson's video URL (null when unknown). */
function youtubeThumb(url: string): string | null {
  const embed = youtubeEmbedUrl(url)
  if (!embed) return null
  const m = embed.match(/\/embed\/([\w-]+)/)
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : null
}

const colomboDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Colombo',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

const colomboTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Colombo',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/** Colombo-timezone date line, e.g. "Tue, 27 Oct". */
function liveDate(iso: string): string {
  return colomboDate.format(new Date(iso))
}

/** Colombo-timezone time, e.g. "18:00". */
function liveTime(iso: string): string {
  return colomboTime.format(new Date(iso))
}

/* ------------------------------------------------------------------ */
/* Card building blocks (reference-screenshot style)                    */
/* ------------------------------------------------------------------ */

/** Corner chip shown on top of a card's media header. */
function HeaderBadge({ label, classes }: { label: string; classes: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold',
        classes,
      )}
    >
      {label}
    </span>
  )
}

/** Full-width pill action used on every feed card. */
function FeedButton({
  children,
  onClick,
  href,
  tone,
  loading,
}: {
  children: React.ReactNode
  onClick?: () => void
  href?: string
  tone: 'cyan' | 'rose' | 'roseLight' | 'blue' | 'blueOutline'
  loading?: boolean
}) {
  const tones: Record<typeof tone, string> = {
    cyan: 'bg-cyan-500 text-white shadow-[0_4px_12px_rgba(6,182,212,0.28)] hover:bg-cyan-600',
    rose: 'bg-rose-500 text-white shadow-[0_4px_12px_rgba(244,63,94,0.28)] hover:bg-rose-600',
    roseLight: 'border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100',
    blue: 'bg-blue-600 text-white shadow-[0_4px_12px_rgba(37,99,235,0.22)] hover:bg-blue-700',
    blueOutline:
      'border border-blue-200 bg-white text-blue-600 hover:border-blue-600 hover:bg-blue-50',
  }
  const cls = cn(
    'inline-flex h-10 w-full select-none items-center justify-center gap-2 rounded-full px-5 text-[13px] font-extrabold transition-all active:scale-[0.98]',
    loading && 'cursor-wait opacity-70',
    tones[tone],
  )
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} disabled={loading} className={cls}>
      {loading && (
        <span
          className={cn(
            'h-4 w-4 animate-spin rounded-full border-2',
            tone === 'roseLight' ? 'border-rose-200 border-t-rose-600' : 'border-white/40 border-t-white',
          )}
        />
      )}
      {children}
    </button>
  )
}

/** Card shell: colored media header + white body (equal-height columns). */
function FeedCard({
  header,
  title,
  meta,
  action,
  description,
}: {
  header: React.ReactNode
  title: string
  meta?: React.ReactNode
  description?: string | null
  action: React.ReactNode
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-[0_1px_4px_rgba(30,41,59,0.05)] transition hover:-translate-y-0.5 hover:shadow-md">
      {header}

      <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3">
        <h3 className="line-clamp-2 text-[14px] font-extrabold leading-snug text-slate-900">
          {title}
        </h3>
        {description && (
          <p className="mt-1 line-clamp-2 text-[11.5px] leading-5 text-slate-400">{description}</p>
        )}
        {meta && <div className="mt-2">{meta}</div>}
        <div className="mt-auto pt-3">{action}</div>
      </div>
    </article>
  )
}

/** Recorded lesson card. `tone="recording"` renders the red recording variant. */
function LessonCard({
  lesson,
  recording,
  onWatch,
}: {
  lesson: Lesson
  recording?: boolean
  onWatch: () => void
}) {
  const thumb = youtubeThumb(lesson.video_url)
  return (
    <FeedCard
      header={
        <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-cyan-100 via-sky-100 to-blue-100">
          {thumb && (
            <img
              src={thumb}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          )}
          <span
            className={cn(
              'relative flex h-12 w-12 items-center justify-center rounded-full bg-white/70 text-cyan-600 shadow-sm ring-1 ring-cyan-200',
              thumb && 'bg-slate-900/50 text-white ring-white/30 backdrop-blur-sm',
            )}
          >
            <Play size={20} className="ml-0.5" />
          </span>

          <div className="absolute right-2 top-2">
            <HeaderBadge
              label={recording ? 'Recording' : 'Media Player'}
              classes={
                thumb
                  ? 'bg-rose-500 text-white'
                  : 'bg-slate-900/70 text-white backdrop-blur-sm'
              }
            />
          </div>
        </div>
      }
      title={lesson.title}
      description={recording ? lesson.description : null}
      meta={
        <p className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
          <span>{recording ? lesson.courses?.title ?? 'Recording' : 'Recording'}</span>
          <span className="tabular-nums">
            {periodLabel(Number(lesson.billing_period.slice(0, 4)), Number(lesson.billing_period.slice(5, 7)))}
          </span>
        </p>
      }
      action={
        <FeedButton tone={recording ? 'rose' : 'cyan'} onClick={onWatch}>
          <Play size={14} />
          Watch Now
        </FeedButton>
      }
    />
  )
}

/** Live class card — pink header, date + Colombo time range, Attend Now. */
function LiveCard({
  live,
  joining,
  onAttend,
}: {
  live: LiveClass
  joining: boolean
  onAttend: () => void
}) {
  return (
    <FeedCard
      header={
        <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-rose-100 via-pink-50 to-rose-100">
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/70 text-rose-500 shadow-sm ring-1 ring-rose-200">
            <Radio size={20} />
          </span>
          <div className="absolute right-2 top-2">
            <HeaderBadge label="Live Link" classes="bg-rose-500 text-white" />
          </div>
        </div>
      }
      title={live.title}
      meta={
        <div className="space-y-1 text-[11px] font-semibold text-slate-400">
          <p>{liveDate(live.scheduled_start)}</p>
          <p className="flex items-center gap-1 tabular-nums">
            <Clock3 size={11} />
            {liveTime(live.scheduled_start)} – {liveTime(live.scheduled_end)}
          </p>
        </div>
      }
      action={
        <FeedButton tone="roseLight" loading={joining} onClick={onAttend}>
          <Radio size={14} />
          Attend Now
        </FeedButton>
      }
    />
  )
}

/** Google Drive item (question paper or tute) — blue folder card. */
function DriveCard({ title, description, href }: { title: string; description: string; href: string }) {
  return (
    <FeedCard
      header={
        <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-100 via-blue-50 to-sky-100">
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/75 text-blue-500 shadow-sm ring-1 ring-blue-200">
            <Folder size={20} />
          </span>
          <div className="absolute right-2 top-2">
            <HeaderBadge label="Drive" classes="bg-blue-600 text-white" />
          </div>
        </div>
      }
      title={title}
      description={description}
      action={
        <FeedButton tone="blue" href={href}>
          <ExternalLink size={14} />
          Open Drive
        </FeedButton>
      }
    />
  )
}

/** Assignment card (amber header — not in the reference, kept consistent). */
function AssignmentCard({ assignment }: { assignment: Assignment }) {
  return (
    <FeedCard
      header={
        <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-amber-100 via-orange-50 to-amber-100">
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/75 text-amber-600 shadow-sm ring-1 ring-amber-200">
            <ClipboardList size={20} />
          </span>
          <div className="absolute right-2 top-2">
            <HeaderBadge label="Assignment" classes="bg-amber-500 text-white" />
          </div>
        </div>
      }
      title={assignment.title}
      meta={
        <p className="text-[11px] font-semibold text-slate-400">
          {assignment.deadline
            ? `Deadline: ${new Date(assignment.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
            : 'No deadline set'}
        </p>
      }
      action={
        <Link to="/student/assignments">
          <FeedButton tone="blueOutline">
            <ExternalLink size={14} />
            Open Assignments
          </FeedButton>
        </Link>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* Blue buttons used on the locked-month pay panel (screenshot 2 style) */
/* ------------------------------------------------------------------ */

function BlueButton({
  children,
  onClick,
  loading,
  full,
}: {
  children: React.ReactNode
  onClick?: () => void
  loading?: boolean
  full?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={cn(
        'inline-flex h-10 select-none items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-[0_4px_12px_rgba(37,99,235,0.22)] transition-all hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60',
        full && 'w-full',
      )}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      )}
      {children}
    </button>
  )
}

/**
 * Course learning page ("reference screenshots"). Left compact course-info
 * panel; right main area with year selector, Jan–Dec month navigation, a
 * category filter pill row (All / Recordings / Live Links / Assignments /
 * Drive Links), a "Showing N items for YYYY-MM" counter, and a responsive feed
 * card grid. Content stays gated server-side: an APPROVED payment for the SELECTED
 * month unlocks it, RLS filters every row, and papers/tutes are additionally
 * restricted to the CURRENT billing month.
 */
export function StudentCourseDetail() {
  const { courseId } = useParams<{ courseId: string }>()
  const { profile } = useAuth()

  const { data, loading, error, reload } = useAsync<DetailData | null>(async () => {
    if (!courseId) throw new Error('Course not found.')
    // Active courses are readable by any authenticated user; an inactive or
    // wrong id results in a friendly not-found state below.
    const courses = await studentApi.listCourses()
    const course = courses.find((c) => c.id === courseId)
    if (!course) throw new Error('NOT_FOUND')

    const [settings, student, payments, lessons, live, assignments, papers, tutes] =
      await Promise.all([
        publicApi.getSettings(),
        studentApi.getMyStudent(),
        studentApi.myPayments(),
        studentApi.myLessons(),
        studentApi.myLiveClasses(),
        studentApi.myAssignments(),
        studentApi.myQuestionPapers(),
        studentApi.myTutes(),
      ])

    return { course, settings, student, payments, lessons, live, assignments, papers, tutes }
  }, [courseId])

  const now = colomboNow()

  /** Selected year (only years with real content for this course + this year). */
  const [selectedYear, setSelectedYear] = useState<number>(now.year)
  const [selectedMonth, setSelectedMonth] = useState<number>(now.month)
  const [pill, setPill] = useState<Pill>('all')

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null)
  const [embedError, setEmbedError] = useState(false)
  const [joiningId, setJoiningId] = useState<string | null>(null)
  const [joinError, setJoinError] = useState<string | null>(null)
  const [busyPay, setBusyPay] = useState(false)
  const [payError, setPayError] = useState<string | null>(null)
  const [paySent, setPaySent] = useState(false)

  const course = data?.course

  /** Years with real data for this course (never invented). */
  const years = useMemo(() => {
    if (!data) return [now.year]
    const set = new Set<number>([now.year])
    for (const l of data.lessons) if (l.course_id === courseId) set.add(l.billing_year)
    for (const l of data.live) if (l.course_id === courseId) set.add(l.billing_year)
    for (const a of data.assignments) if (a.course_id === courseId) set.add(a.billing_year)
    for (const p of data.payments) {
      if (p.course_id === courseId && p.status === 'approved') set.add(p.billing_year)
    }
    return [...set].sort((a, b) => b - a)
  }, [data, courseId, now.year])

  /**
   * Payment status (own rows only, RLS) for course × selected month.
   * The month's content is unlocked only for 'approved'.
   */
  const selectedPayment: Payment | undefined = useMemo(() => {
    if (!data || !course) return undefined
    return data.payments.find(
      (p) =>
        p.course_id === course.id &&
        p.billing_year === selectedYear &&
        p.billing_month === selectedMonth,
    )
  }, [data, course, selectedYear, selectedMonth])

  const unlocked = selectedPayment?.status === 'approved'
  const pending = selectedPayment?.status === 'pending'
  const rejected = selectedPayment?.status === 'rejected'
  const accountApproved = data?.student?.status === 'approved'

  const period = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`
  const monthLessons = useMemo(
    () =>
      (data?.lessons ?? []).filter(
        (l) => l.course_id === courseId && periodOf(l.billing_period) === period && l.is_active,
      ),
    [data, courseId, period],
  )
  const monthLive = useMemo(
    () =>
      (data?.live ?? []).filter(
        (l) => l.course_id === courseId && periodOf(l.billing_period) === period && l.is_active,
      ),
    [data, courseId, period],
  )
  const monthAssignments = useMemo(
    () =>
      (data?.assignments ?? []).filter(
        (a) => a.course_id === courseId && periodOf(a.billing_period) === period && a.is_active,
      ),
    [data, courseId, period],
  )

  // Papers/tutes are course-wide and RLS-restricted to the CURRENT billing
  // month's approved payment — so they can be listed only when both hold.
  const resourcesUnlocked =
    Boolean(unlocked) && period === currentPeriod() && resourceCountOf(data, courseId) > 0
  const resourceCount = resourceCountOf(data, courseId)

  const totalCount =
    monthLessons.length +
    monthLive.length +
    monthAssignments.length +
    (resourcesUnlocked ? resourceCount : 0)

  /** Filter pills with live counts, exactly like the reference. */
  const pills: Array<{ id: Pill; label: string; count: number; icon: typeof Play }> = useMemo(() => {
    const list: Array<{ id: Pill; label: string; count: number; icon: typeof Play }> = [
      { id: 'all', label: 'All', count: totalCount, icon: SlidersHorizontal },
      // The schema stores recorded video in `lessons`; students see it as
      // "Recordings", so there is only one pill (no duplicate "Lessons").
      { id: 'recordings', label: 'Recordings', count: monthLessons.length, icon: MonitorPlay },
      { id: 'live', label: 'Live Links', count: monthLive.length, icon: Radio },
      { id: 'assignments', label: 'Assignments', count: monthAssignments.length, icon: ClipboardList },
    ]
    if (resourcesUnlocked) {
      list.push({ id: 'drive', label: 'Drive Links', count: resourceCount, icon: Folder })
    }
    return list.filter((p) => p.id === 'all' || p.count > 0)
  }, [totalCount, monthLessons, monthLive, monthAssignments, resourcesUnlocked, resourceCount])

  async function payMonth() {
    setPayError(null)
    setPaySent(false)
    if (!course) return
    if (!data?.settings.whatsapp_number) {
      setPayError('The WhatsApp contact is not published yet. Please contact the teacher directly.')
      return
    }
    if (!profile) {
      setPayError('Your session has expired. Please log in again.')
      return
    }
    setBusyPay(true)
    try {
      if (!selectedPayment || rejected) {
        await studentApi.markPaymentSent(course.id, selectedYear, selectedMonth, '')
      }
      const link = whatsappLink(
        data.settings.whatsapp_number,
        paymentReceiptText(
          profile.full_name,
          data.student?.phone ?? '',
          course.title,
          selectedYear,
          selectedMonth,
          course.monthly_fee_lkr,
        ),
      )
      window.open(link, '_blank', 'noopener noreferrer', )
      setPaySent(true)
      reload()
    } catch (e) {
      setPayError(e instanceof Error ? e.message : 'Could not record the payment.')
    } finally {
      setBusyPay(false)
    }
  }

  /** Meeting link is resolved server-side (authorization + join window). */
  async function attend(classId: string) {
    setJoinError(null)
    setJoiningId(classId)
    try {
      const url = await studentApi.getLiveJoinLink(classId)
      if (url) {
        window.open(url, '_blank', 'noopener noreferrer')
      } else {
        setJoinError('The meeting link opens only inside the access window set by the teacher. Please come back at the class time.')
      }
    } catch (e) {
      setJoinError(e instanceof Error ? e.message : 'Could not get the meeting link.')
    } finally {
      setJoiningId(null)
    }
  }

  function switchYear(y: number) {
    setSelectedYear(y)
    setPill('all')
    setPayError(null)
    setJoinError(null)
    setPaySent(false)
  }

  function switchMonth(m: number) {
    setSelectedMonth(m)
    setPill('all')
    setPayError(null)
    setJoinError(null)
    setPaySent(false)
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <LoadingState label="Loading course…" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        {error.includes('NOT_FOUND') ? (
          <EmptyState
            title="Course not found"
            description="This course is not available. It may have been unpublished by the teacher."
            action={
              <Link to="/student" className="text-sm font-bold text-blue-600 underline underline-offset-2">
                Back to My Courses
              </Link>
            }
          />
        ) : (
          <ErrorState message={error} onRetry={reload} />
        )}
      </div>
    )
  }

  if (!data || !course) return null

  const teacherName = data.settings.whatsapp_display?.trim() || 'Learn with Manusha'
  const initials = teacherName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className="space-y-5 pb-20">
      {/* Back */}
      <Link
        to="/student"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:text-blue-600"
        aria-label="Back to My Courses"
        title="Back to My Courses"
      >
        <ArrowLeft size={17} />
      </Link>

      {/* ---------------------------------------------------------- */}
      {/* Layout: compact info sidebar + feed main area               */}
      {/* ---------------------------------------------------------- */}
      <div className="grid items-start gap-6 lg:grid-cols-[270px_1fr]">

        {/* LEFT — course info sidebar */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_4px_rgba(30,41,59,0.04)] sm:p-5 lg:sticky lg:top-28">
          <div className="flex h-36 w-36 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-3xl font-extrabold text-white shadow-sm">
            {initials || <GraduationCap size={38} />}
          </div>

          <p className="mt-3 text-[11px] font-medium text-slate-400">{teacherName}</p>

          <h1 className="mt-1 text-[17px] font-extrabold leading-snug text-slate-900">
            {course.title}
          </h1>

          {course.grade_label && (
            <p className="mt-2 text-xs font-bold text-blue-600">{course.grade_label}</p>
          )}

          <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Monthly Class
          </p>

          <p className="mt-3 text-lg font-extrabold tracking-tight text-slate-900">
            {feeLabel(course.monthly_fee_lkr)}
          </p>

          {/* payment status for the selected month */}
          <div className="mt-2">
            {unlocked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                <CheckCircle2 size={11} />
                PAID — {MONTH_SHORT[selectedMonth - 1]} {selectedYear}
              </span>
            ) : pending ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                <Clock3 size={11} />
                PENDING
              </span>
            ) : rejected ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">
                <XCircle size={11} />
                REJECTED
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                <Lock size={11} />
                NOT PAID
              </span>
            )}
          </div>

          {course.description && (
            <p className="mt-3 line-clamp-5 text-xs leading-5 text-slate-400">
              {course.description}
            </p>
          )}
        </aside>

        {/* RIGHT — year, months, filter pills, feed cards */}
        <section className="min-w-0 space-y-4">

          {/* Year selector + month navigation */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <div className="flex flex-wrap gap-2">
              {years.map((y) => (
                <button
                  key={y}
                  type="button"
                  aria-pressed={selectedYear === y}
                  onClick={() => switchYear(y)}
                  className={
                    selectedYear === y
                      ? 'rounded-lg bg-blue-600 px-4 py-2 text-sm font-extrabold text-white shadow-[0_4px_12px_rgba(37,99,235,0.22)]'
                      : 'rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-500 transition hover:border-blue-300 hover:text-blue-600'
                  }
                >
                  {y}
                </button>
              ))}
            </div>

            {/* Months — Jan..Dec horizontal */}
            <div className="ml-auto flex flex-wrap items-center gap-1" role="tablist" aria-label="Month">
              {MONTH_SHORT.map((label, i) => {
                const m = i + 1
                const selected = selectedMonth === m
                const paid = (data.payments ?? []).some(
                  (p) =>
                    p.course_id === course.id &&
                    p.billing_year === selectedYear &&
                    p.billing_month === m &&
                    p.status === 'approved',
                )
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => switchMonth(m)}
                    title={
                      paid
                        ? `${label} ${selectedYear} — paid`
                        : `Select ${label} ${selectedYear}`
                    }
                    className={
                      selected
                        ? 'flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-extrabold text-white shadow-sm'
                        : 'flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600'
                    }
                  >
                    {label}
                    {paid && <CheckCircle2 size={11} className={selected ? 'text-emerald-300' : 'text-emerald-500'} />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Category filter pills — white cards with counts, active = dark */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Content filters"
          >
            {pills.map((p) => {
              const active = pill === p.id
              const Icon = p.icon
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-pressed={active}
                  onClick={() => setPill(p.id)}
                  className={
                    active
                      ? 'flex shrink-0 items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_6px_16px_rgba(15,23,42,0.25)]'
                      : 'flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 shadow-[0_1px_3px_rgba(30,41,59,0.05)] transition hover:border-slate-300 hover:text-slate-900'
                  }
                >
                  <Icon size={13} className={active ? '' : 'text-slate-400'} />
                  {p.label}
                  <span
                    className={cn(
                      'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums',
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500',
                    )}
                  >
                    {p.count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* "Showing N items for 2026-10" counter line */}
          {unlocked && (
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-500">
              <Sparkles size={14} className="text-cyan-500" />
              Showing{' '}
              <strong className="text-slate-900" aria-live="polite">
                {totalCount}
              </strong>{' '}
              {totalCount === 1 ? 'item' : 'items'} for{' '}
              <strong className="text-slate-900 tabular-nums">{period}</strong>
            </p>
          )}

          {joinError && <Alert kind="error">{joinError}</Alert>}

          {/* Locked month state */}
          {!unlocked && (
            <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <Lock size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-extrabold text-slate-900">
                    {periodLabel(selectedYear, selectedMonth)} is locked
                  </h2>

                  {rejected && selectedPayment?.rejection_reason ? (
                    <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-700">
                      <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                      Previous payment was rejected: {selectedPayment.rejection_reason}
                    </p>
                  ) : pending ? (
                    <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-700">
                      <Clock3 size={14} className="mt-0.5 shrink-0" />
                      Your payment record for {periodLabel(selectedYear, selectedMonth)} is <strong>pending</strong> —
                      send the bank receipt on WhatsApp if you have not yet, then wait for the teacher's verification.
                    </p>
                  ) : (
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      The lessons for this month unlock after the teacher verifies the payment for{' '}
                      <strong>{periodLabel(selectedYear, selectedMonth)}</strong>. Paying one month never unlocks another.
                    </p>
                  )}

                  {!accountApproved && (
                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      Your account is not approved yet, so payments are not available.
                    </p>
                  )}

                  {accountApproved && (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <BlueButton loading={busyPay} onClick={() => void payMonth()}>
                        <MessageCircle size={15} />
                        {pending ? 'Send receipt on WhatsApp again' : 'Pay this month — send receipt via WhatsApp'}
                      </BlueButton>
                      <Link
                        to="/bank-details"
                        className="text-xs font-bold text-blue-600 underline underline-offset-2"
                      >
                        Bank payment details
                      </Link>
                    </div>
                  )}

                  {payError && (
                    <div className="mt-3">
                      <Alert kind="error">{payError}</Alert>
                    </div>
                  )}
                  {paySent && (
                    <div className="mt-3">
                      <Alert kind="success">
                        WhatsApp opened — attach your bank receipt in the chat. Nothing is verified by this message.
                      </Alert>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Feed cards — only rendered when the selected month is verified */}
          {unlocked && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {/* Recordings (the `lessons` table), with the red recording style */}
              {(pill === 'all' || pill === 'recordings') &&
                monthLessons.map((l) => (
                  <LessonCard
                    key={`rec-${l.id}`}
                    lesson={l}
                    recording={pill === 'recordings'}
                    onWatch={() => {
                      setActiveLesson(l)
                      setEmbedError(false)
                    }}
                  />
                ))}

              {/* Live classes */}
              {(pill === 'all' || pill === 'live') &&
                monthLive.map((lc) => (
                  <LiveCard
                    key={lc.id}
                    live={lc}
                    joining={joiningId === lc.id}
                    onAttend={() => void attend(lc.id)}
                  />
                ))}

              {/* Assignments */}
              {(pill === 'all' || pill === 'assignments') &&
                monthAssignments.map((a) => <AssignmentCard key={a.id} assignment={a} />)}

              {/* Papers + tutes (RLS: current billing month only) */}
              {(pill === 'all' || pill === 'drive') && resourcesUnlocked && (
                <>
                  {data.papers
                    .filter((p) => p.course_id === courseId && p.is_active)
                    .map((p) => (
                      <DriveCard
                        key={p.id}
                        title={p.title}
                        description={
                          p.description
                            ? `${p.paper_year ? `${p.paper_year} · ` : ''}${p.description}`
                            : p.paper_year
                              ? `${p.paper_year} question paper`
                              : 'Question paper'
                        }
                        href={p.drive_url}
                      />
                    ))}

                  {data.tutes
                    .filter((t) => t.course_id === courseId && t.is_active)
                    .map((t) => (
                      <DriveCard
                        key={t.id}
                        title={t.title}
                        description={t.description ?? 'Tute sheet'}
                        href={t.drive_url}
                      />
                    ))}
                </>
              )}

              {/* Honest empty state inside an unlocked month */}
              {totalCount === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:col-span-2 lg:col-span-3 xl:col-span-4">
                  <EmptyState
                    title="No content published yet"
                    description={`Nothing has been published for ${periodLabel(selectedYear, selectedMonth)} yet. Check back after the teacher uploads the content for ${course.title}.`}
                    action={
                      <button
                        type="button"
                        onClick={() => reload()}
                        className="inline-flex h-10 items-center rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700"
                      >
                        Refresh
                      </button>
                    }
                  />
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Floating WhatsApp button — like the reference */}
      {data.settings.whatsapp_number && (
        <a
          href={whatsappLink(data.settings.whatsapp_number, 'Hello Sir, I have a question about my classes.')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact the teacher on WhatsApp"
          title="Contact the teacher on WhatsApp"
          className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_10px_30px_rgba(16,185,129,0.45)] transition-transform hover:scale-105 hover:bg-emerald-600"
        >
          <MessageCircle size={26} />
        </a>
      )}

      {/* Video dialog — same player pattern as the lessons library */}
      <Dialog
        open={Boolean(activeLesson)}
        onClose={() => setActiveLesson(null)}
        title={activeLesson?.title ?? 'Lesson'}
        wide
      >
        {activeLesson && (
          <div className="space-y-5">
            {youtubeEmbedUrl(activeLesson.video_url) && !embedError ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-lg">
                <div className="aspect-video w-full">
                  <iframe
                    title={activeLesson.title}
                    className="h-full w-full"
                    src={youtubeEmbedUrl(activeLesson.video_url) ?? ''}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    onError={() => setEmbedError(true)}
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm leading-6 text-rose-700">
                This video is currently unavailable. Please contact the teacher if the problem continues.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">Playback trouble? Open the original video in YouTube.</p>
              <a
                href={activeLesson.video_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white transition-colors hover:bg-blue-700"
              >
                <ExternalLink size={14} />
                Open in YouTube
              </a>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  )
}

/**
 * Active papers + tutes for this course (the app's only drive_url tables).
 */
function resourceCountOf(data: DetailData | null | undefined, courseId?: string): number {
  if (!data || !courseId) return 0
  return (
    data.papers.filter((p) => p.is_active && p.course_id === courseId).length +
    data.tutes.filter((t) => t.is_active && t.course_id === courseId).length
  )
}
