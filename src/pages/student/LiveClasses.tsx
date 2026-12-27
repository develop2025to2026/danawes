
import { useState } from 'react'
import {
  Calendar,
  LogIn,
  Clock3,
  Video,
  BookOpen,
  CalendarDays,
  History,
  ArrowUpRight,
  Radio,
} from 'lucide-react'
import { studentApi } from '../../lib/api/student'
import { useAsync, errMessage } from '../../lib/useAsync'
import { Button, Alert, EmptyState } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { formatColombo, isPastColombo, parsePeriod, periodLabel } from '../../lib/billing'
import type { LiveClass } from '../../lib/types'

export function StudentLive() {
  const { data: classes, loading, error, reload } = useAsync(() => studentApi.myLiveClasses(), [])
  const [joinMessage, setJoinMessage] = useState<{ kind: 'error' | 'info'; text: string; link?: string } | null>(null)
  const [joining, setJoining] = useState<string | null>(null)

  async function join(l: LiveClass) {
    setJoining(l.id)
    setJoinMessage(null)
    try {
      const url = await studentApi.getLiveJoinLink(l.id)
      if (url) {
        // Authorization and the access window were re-checked server-side.
        window.open(url, '_blank', 'noopener,noreferrer')
        setJoinMessage({ kind: 'info', text: `Class link for "${l.title}" opened in a new tab.` , link: url })
      } else if (isPastColombo(l.scheduled_end)) {
        setJoinMessage({ kind: 'error', text: 'This live class has already ended. Look for the recorded lesson instead.' })
      } else {
        setJoinMessage({
          kind: 'error',
          text: `The join link opens ${l.access_minutes_before} minutes before the class starts (${formatColombo(l.scheduled_start)}).`,
        })
      }
    } catch (e) {
      setJoinMessage({ kind: 'error', text: errMessage(e) })
    } finally {
      setJoining(null)
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-violet-100 bg-white p-8 shadow-sm">
        <LoadingState label="Loading live classes…" />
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

  const upcoming = classes?.filter((c) => !isPastColombo(c.scheduled_end)) ?? []
  const past = classes?.filter((c) => isPastColombo(c.scheduled_end)) ?? []

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-700 p-6 text-white shadow-lg shadow-violet-200 sm:p-8">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-indigo-400/20 blur-2xl" />

        <div className="relative flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur">
            <Video size={32} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-200">
              Student Learning
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Live Classes
            </h1>
            <p className="mt-2 text-sm text-violet-100">
              Join your scheduled online classes and continue learning.
            </p>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white">
            <Radio size={15} />
            Online learning
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white">
            <CalendarDays size={15} />
            Sri Lanka time
          </div>
        </div>
      </header>

      {/* Timezone Information */}
      <div className="flex items-start gap-3 rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
        <Clock3 size={19} className="mt-0.5 shrink-0 text-violet-600" />
        <p className="text-sm leading-6 text-slate-600">
          All times are Sri Lanka time (Asia/Colombo). The join button appears only when you are authorized and within the access window.
        </p>
      </div>

      {/* Join Status Message */}
      {joinMessage && (
        <Alert kind={joinMessage.kind === 'error' ? 'error' : 'info'}>
          {joinMessage.text}
          {joinMessage.link && (
            <a
              href={joinMessage.link}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex items-center gap-1 font-semibold underline"
            >
              open again
              <ArrowUpRight size={14} />
            </a>
          )}
        </Alert>
      )}

      {/* Empty State */}
      {classes?.length === 0 && (
        <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
          <EmptyState
            icon={<Calendar size={24} className="text-violet-500" aria-hidden="true" />}
            title="No live classes assigned to you yet"
            description="Live classes for your enrolled courses will appear here as they are scheduled."
          />
        </div>
      )}

      {/* Upcoming Classes */}
      {upcoming.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <CalendarDays size={19} />
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Upcoming Classes
                </h2>
              </div>
              <p className="mt-2 text-sm text-slate-500">
                Your scheduled live learning sessions.
              </p>
            </div>

            <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
              {upcoming.length} {upcoming.length === 1 ? 'Class' : 'Classes'}
            </span>
          </div>

          <div className="space-y-4">
            {upcoming.map((c) => {
              const startsSoon = !isPastColombo(c.scheduled_start)
              const { year, month } = parsePeriod(c.billing_period)

              return (
                <article
                  key={c.id}
                  className="group overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_6px_25px_rgba(109,40,217,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50/80 to-indigo-50/70 px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-violet-700 shadow-sm">
                        <Video size={13} />
                        Live Session
                      </span>

                      <span className="rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
                        {periodLabel(year, month)}
                      </span>

                      {c.is_homework_day && (
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                          Homework-checking day
                        </span>
                      )}
                    </div>

                    <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Scheduled
                    </span>
                  </div>

                  <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-extrabold text-slate-900 transition-colors group-hover:text-violet-700">
                        {c.title}
                      </h3>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                          <BookOpen size={14} />
                          {c.courses?.title}
                        </span>
                      </div>

                      {c.description && (
                        <p className="mt-3 text-sm leading-6 text-slate-500">
                          {c.description}
                        </p>
                      )}

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-violet-100 bg-violet-50/50 p-3">
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                            <Calendar size={14} className="text-violet-600" />
                            Starts
                          </p>
                          <p className="mt-2 text-sm font-bold text-slate-800">
                            {formatColombo(c.scheduled_start)}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3">
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                            <Clock3 size={14} className="text-indigo-600" />
                            Ends
                          </p>
                          <p className="mt-2 text-sm font-bold text-slate-800">
                            {formatColombo(c.scheduled_end)}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock3 size={14} className="text-violet-500" />
                        Joining opens {c.access_minutes_before} minutes before the start time.
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col gap-2 lg:w-40">
                      <Button
                        icon={<LogIn size={16} />}
                        loading={joining === c.id}
                        onClick={() => join(c)}
                      >
                        {startsSoon ? 'Join class' : 'Details'}
                      </Button>

                      <p className="text-center text-[11px] text-slate-400">
                        Secure class access
                      </p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* Past Classes */}
      {past.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <History size={19} />
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Past Classes
                </h2>
              </div>
              <p className="mt-2 text-sm text-slate-500">
                Previously scheduled live sessions.
              </p>
            </div>

            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600">
              {past.length} {past.length === 1 ? 'Class' : 'Classes'}
            </span>
          </div>

          <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="border-b border-violet-100 bg-violet-50/70">
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Class
                    </th>
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Course
                    </th>
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Held on
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-violet-50">
                  {past.map((c) => (
                    <tr
                      key={c.id}
                      className="transition-colors hover:bg-violet-50/40"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                            <Video size={17} />
                          </div>
                          <span className="font-semibold text-slate-600">
                            {c.title}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-500">
                        {c.courses?.title}
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-500">
                        {formatColombo(c.scheduled_start)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

    </div>
  )
}
