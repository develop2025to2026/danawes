import { useMemo, useState } from 'react'
import {
  PlayCircle,
  Lock,
  ShieldAlert,
  BookOpen,
  Video,
  CalendarDays,
  GraduationCap,
  Play,
  Sparkles,
  MonitorPlay,
  Maximize,
  ShieldCheck,
} from 'lucide-react'

import { studentApi } from '../../lib/api/student'
import { useAsync } from '../../lib/useAsync'
import { Dialog, EmptyState, Button } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { cn } from '../../lib/utils'
import { periodLabel, currentPeriod, periodOf } from '../../lib/billing'
import type { Lesson } from '../../lib/types'

interface Grouped {
  courseId: string
  title: string
  months: Array<{
    period: string
    lessons: Lesson[]
  }>
}

export function StudentLessons() {
  const {
    data: lessons,
    loading,
    error,
    reload,
  } = useAsync(() => studentApi.myLessons(), [])

  const [active, setActive] = useState<Lesson | null>(null)
  const [embedError, setEmbedError] = useState(false)

  // Convert YouTube links into valid embed URLs.
  const getVideoEmbedUrl = (videoUrl: string) => {
    try {
      const url = new URL(videoUrl)
      let videoId = ''

      if (url.hostname === 'youtu.be' || url.hostname === 'www.youtu.be') {
        videoId = url.pathname.split('/').filter(Boolean)[0] ?? ''
      } else if (
        url.hostname === 'youtube.com' ||
        url.hostname === 'www.youtube.com' ||
        url.hostname === 'm.youtube.com'
      ) {
        if (url.pathname === '/watch') {
          videoId = url.searchParams.get('v') ?? ''
        } else if (
          url.pathname.startsWith('/embed/') ||
          url.pathname.startsWith('/shorts/')
        ) {
          videoId = url.pathname.split('/')[2] ?? ''
        }
      }

      if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
        return null
      }

      return `https://www.youtube.com/embed/${videoId}?rel=0&playsinline=1`
    } catch {
      return null
    }
  }

  // Group lessons by course and billing month.
  // Existing backend authorization remains unchanged.
  const groups = useMemo<Grouped[]>(() => {
    if (!lessons) return []

    const byCourse = new Map<string, Grouped>()

    for (const lesson of lessons) {
      const group = byCourse.get(lesson.course_id) ?? {
        courseId: lesson.course_id,
        title: lesson.courses?.title ?? '—',
        months: [],
      }

      const period = periodOf(lesson.billing_period)
      const month = group.months.find((item) => item.period === period)

      if (month) {
        month.lessons.push(lesson)
      } else {
        group.months.push({
          period,
          lessons: [lesson],
        })
      }

      byCourse.set(lesson.course_id, group)
    }

    for (const group of byCourse.values()) {
      group.months.sort((a, b) => b.period.localeCompare(a.period))
    }

    return [...byCourse.values()]
  }, [lessons])

  const openLesson = (lesson: Lesson) => {
    setEmbedError(false)
    setActive(lesson)
  }

  const closeLesson = () => {
    setActive(null)
    setEmbedError(false)
  }

  const activeVideoUrl = active
    ? getVideoEmbedUrl(active.video_url)
    : null

  if (loading) {
    return (
      <div className="rounded-3xl border border-violet-100 bg-white p-8 shadow-sm">
        <LoadingState label="Loading lessons…" />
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

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-700 p-6 text-white shadow-lg shadow-violet-200 sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-indigo-400/20 blur-2xl" />

        <div className="relative flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur">
            <PlayCircle size={32} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-200">
              Student Recording Library
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Recordings
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100">
              ඔබට අවසර ලැබී ඇති පාඩම් වීඩියෝ මෙතැනින් නරඹන්න.
            </p>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white">
            <Video size={15} />
            Video Lessons
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white">
            <Lock size={15} />
            Secure Access
          </div>
        </div>
      </header>

      {/* Access Information */}
      <div className="flex items-start gap-3 rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
        <Lock size={19} className="mt-0.5 shrink-0 text-violet-600" />

        <p className="text-sm leading-6 text-slate-600">
          ඔබ ගෙවීම් තහවුරු කර ඇති පාඨමාලාවලට සහ මාසවලට අදාළ
          Recordings පමණක් මෙහි දර්ශනය වේ.
        </p>
      </div>

      {/* Empty State */}
      {lessons && lessons.length === 0 && (
        <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
          <EmptyState
            icon={
              <Lock
                size={24}
                className="text-violet-500"
                aria-hidden="true"
              />
            }
            title="No unlocked recordings yet"
            description="ඔබගේ ගිණුම අනුමත කර, පාඨමාලාවට ඇතුළත් කර, අදාළ මාසයේ ගෙවීම තහවුරු කළ පසු Recordings ලබාගත හැකිය."
            action={
              <Button onClick={() => reload()}>
                Refresh
              </Button>
            }
          />
        </div>
      )}

      {/* Course Groups */}
      {groups.map((group) => (
        <section
          key={group.courseId}
          className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_6px_25px_rgba(109,40,217,0.05)]"
        >

          {/* Course Header */}
          <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-5 sm:px-6">
            <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[22px] border-white/10" />

            <div className="relative flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-white">
                <GraduationCap size={24} />
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-200">
                  Course Library
                </p>

                <h2 className="mt-1 truncate text-lg font-extrabold text-white sm:text-xl">
                  {group.title}
                </h2>
              </div>

              <div className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white sm:flex">
                <BookOpen size={14} />

                {group.months.reduce(
                  (total, month) => total + month.lessons.length,
                  0
                )}{' '}
                Recordings
              </div>
            </div>
          </div>

          {/* Monthly Groups */}
          <div className="divide-y divide-violet-100">
            {group.months.map((month) => {
              const isCurrent = month.period === currentPeriod()

              return (
                <div key={month.period} className="p-5 sm:p-6">

                  {/* Month Header */}
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                        <CalendarDays size={18} />
                      </div>

                      <div>
                        <h3 className="text-sm font-extrabold text-slate-800">
                          {periodLabel(
                            Number(month.period.split('-')[0]),
                            Number(month.period.split('-')[1])
                          )}
                        </h3>

                        <p className="mt-0.5 text-xs text-slate-400">
                          {month.lessons.length}{' '}
                          {month.lessons.length === 1
                            ? 'Recording'
                            : 'Recordings'}
                        </p>
                      </div>
                    </div>

                    {isCurrent && (
                      <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                        <Sparkles size={13} />
                        Current Month
                      </span>
                    )}
                  </div>

                  {/* Lessons List */}
                  <ul className="space-y-2">
                    {month.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          className={cn(
                            'group flex w-full items-center gap-3 rounded-2xl border border-violet-100 bg-white p-3.5 text-left transition-all duration-200 hover:border-violet-300 hover:bg-violet-50/60 hover:shadow-sm sm:p-4'
                          )}
                          onClick={() => openLesson(lesson)}
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700 transition-all group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white">
                            <Play size={19} className="ml-0.5" />
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold text-slate-800 transition-colors group-hover:text-violet-700">
                              {lesson.title}
                            </span>

                            {lesson.description && (
                              <span className="mt-1 block truncate text-xs text-slate-500">
                                {lesson.description}
                              </span>
                            )}

                            <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                              <Video size={12} />
                              පාඩම් වීඩියෝව
                            </span>
                          </span>

                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-all group-hover:bg-violet-600 group-hover:text-white">
                            <PlayCircle size={19} />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>
      ))}

      {/* Large Video Player Dialog */}
      <Dialog
        open={Boolean(active)}
        onClose={closeLesson}
        title={active?.title ?? 'Recording'}
        wide
      >
        {active && (
          <div className="space-y-5">

            {/* Video Heading */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <MonitorPlay size={23} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-600">
                    Lesson Recording
                  </p>

                  <h3 className="mt-1 truncate text-base font-extrabold text-slate-900">
                    {active.title}
                  </h3>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                <ShieldCheck size={14} />
                Authorized Lesson
              </span>
            </div>

            {/* LARGE VIDEO PLAYER */}
            {activeVideoUrl && !embedError ? (
              <div className="w-full overflow-hidden rounded-2xl border border-slate-800 bg-black shadow-xl">

                {/* Player Header */}
                <div className="flex items-center justify-between gap-3 bg-slate-900 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />

                    <span className="text-xs font-bold text-white">
                      Video Player
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Maximize size={13} />
                    Full Screen Available
                  </div>
                </div>

                {/* Responsive 16:9 Player */}
                <div className="relative aspect-video w-full bg-black">
                  <iframe
                    key={active.id}
                    title={active.title}
                    src={activeVideoUrl}
                    className="absolute inset-0 h-full w-full border-0"
                    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    loading="eager"
                    referrerPolicy="strict-origin-when-cross-origin"
                    onError={() => setEmbedError(true)}
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600">
                    <ShieldAlert size={22} />
                  </div>

                  <div>
                    <p className="font-bold text-rose-800">
                      Video unavailable
                    </p>

                    <p className="mt-1 text-sm leading-6 text-rose-700">
                      මෙම වීඩියෝව දැනට Play කළ නොහැකියි.
                      වීඩියෝව පරීක්ෂා කර නැවත උත්සාහ කරන්න.
                      ගැටලුව දිගටම පවතී නම් ගුරුවරයා අමතන්න.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Video Description */}
            {active.description && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <BookOpen size={17} className="text-violet-600" />

                  <h4 className="text-sm font-bold text-slate-800">
                    පාඩම පිළිබඳ විස්තර
                  </h4>
                </div>

                <p className="text-sm leading-7 text-slate-600">
                  {active.description}
                </p>
              </div>
            )}

            {/* Student Instructions */}
            <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <Sparkles size={19} />
                </div>

                <div className="flex-1">
                  <h4 className="text-sm font-extrabold text-violet-900">
                    වීඩියෝව නැරඹීමේදී
                  </h4>

                  <ul className="mt-2 space-y-2 text-xs leading-6 text-slate-600">
                    <li>
                      • වීඩියෝව සම්පූර්ණ තිරයෙන් නැරඹීමට Player එකේ Full Screen පහසුකම භාවිත කරන්න.
                    </li>

                    <li>
                      • පැහැදිලිව ඇසීමට Headphones භාවිත කළ හැකියි.
                    </li>

                    <li>
                      • වැදගත් කරුණු සටහන් කරගෙන පාඩම අධ්‍යයනය කරන්න.
                    </li>

                    <li>
                      • වීඩියෝව නැරඹීමේදී අන්තර්ජාල සම්බන්ධතාවය ස්ථාවරව තබාගන්න.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Personal Learning Notice */}
            <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
              <Lock size={17} className="mt-0.5 shrink-0 text-violet-600" />

              <p className="text-xs leading-6 text-slate-500">
                මෙම පාඩම් වීඩියෝ ඔබගේ පෞද්ගලික අධ්‍යාපන කටයුතු සඳහා පමණි.
                වෙනත් අය සමඟ වීඩියෝ හෝ ඒවාට ප්‍රවේශ වීමේ තොරතුරු
                බෙදා නොගන්න.
              </p>
            </div>

          </div>
        )}
      </Dialog>
    </div>
  )
}