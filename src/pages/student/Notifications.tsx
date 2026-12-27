
import {
  Megaphone,
  ClipboardList,
  Bell,
  CalendarDays,
  BookOpen,
  MessageSquare,
  Award,
  GraduationCap,
  Info,
  CheckCircle2,
} from 'lucide-react'
import { studentApi } from '../../lib/api/student'
import { useAsync } from '../../lib/useAsync'
import { StatusBadge } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { formatColombo } from '../../lib/billing'
import type { Announcement, Submission, Assignment } from '../../lib/types'

export function StudentNotifications() {
  const { data, loading, error, reload } = useAsync<{
    announcements: Announcement[]
    graded: Submission[]
  }>(async () => {
    const [announcements, submissions] = await Promise.all([
      studentApi.myAnnouncements(),
      studentApi.mySubmissions(),
    ])
    return { announcements, graded: submissions.filter((s) => s.status !== 'pending') }
  }, [])

  if (loading) {
    return (
      <div className="rounded-3xl border border-violet-100 bg-white p-8 shadow-sm">
        <LoadingState />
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
            <Bell size={32} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-200">
              Student Updates
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Notifications
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100">
              Stay updated with teacher announcements and your assignment feedback.
            </p>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white">
            <Megaphone size={15} />
            Announcements
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white">
            <ClipboardList size={15} />
            Assignment Feedback
          </div>
        </div>
      </header>

      {/* Announcements Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Megaphone size={19} />
              </span>
              Announcements
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Important updates from your teacher.
            </p>
          </div>

          <span className="rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
            {data?.announcements.length ?? 0} Updates
          </span>
        </div>

        {/* Empty Announcements */}
        {data?.announcements.length === 0 && (
          <div className="rounded-3xl border border-dashed border-violet-200 bg-violet-50/40 px-5 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-violet-500 shadow-sm">
              <Megaphone size={26} />
            </div>

            <h3 className="mt-4 font-bold text-slate-800">
              No announcements yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              No announcements for your courses right now. New teacher updates will appear here.
            </p>
          </div>
        )}

        {/* Announcement Cards */}
        <div className="space-y-4">
          {data?.announcements.map((a) => (
            <article
              key={a.id}
              className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_6px_25px_rgba(109,40,217,0.05)] transition-all duration-200 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/60"
            >
              <div className="flex items-center justify-between gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50/70 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-violet-700 shadow-sm">
                    <Megaphone size={16} />
                  </div>

                  <span className="text-xs font-bold uppercase tracking-wider text-violet-700">
                    Teacher Announcement
                  </span>
                </div>

                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <CalendarDays size={13} />
                  {formatColombo(a.created_at)}
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {a.title}
                  </h3>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                    <BookOpen size={13} />
                    {a.courses?.title ?? 'All courses'}
                  </span>
                </div>

                <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                  <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <MessageSquare size={14} className="text-violet-500" />
                    Message
                  </p>

                  <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
                    {a.body}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                  <CalendarDays size={14} />
                  Published {formatColombo(a.created_at)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Recent Feedback Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                <ClipboardList size={19} />
              </span>
              Recent Feedback
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Results and feedback from your submitted papers.
            </p>
          </div>

          <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
            {data?.graded.length ?? 0} Reviewed
          </span>
        </div>

        {/* Empty Feedback */}
        {data && data.graded.length === 0 && (
          <div className="rounded-3xl border border-dashed border-indigo-200 bg-indigo-50/40 px-5 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-indigo-500 shadow-sm">
              <ClipboardList size={26} />
            </div>

            <h3 className="mt-4 font-bold text-slate-800">
              No reviewed papers yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Submit papers from the Assignments page. Your teacher's results and feedback will appear here.
            </p>
          </div>
        )}

        {/* Feedback Cards */}
        <div className="space-y-3">
          {data?.graded.map((s) => (
            <article
              key={s.id}
              className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-[0_4px_20px_rgba(109,40,217,0.04)] transition-all hover:border-violet-200 hover:shadow-md"
            >
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
                    <GraduationCap size={22} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">
                      {s.assignments?.title ?? '—'}
                    </h3>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <CalendarDays size={13} />
                      Reviewed {s.reviewed_at ? formatColombo(s.reviewed_at) : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <StatusBadge status={s.status} />

                  <div className="flex items-center gap-2 rounded-xl border border-violet-100 bg-violet-50/70 px-4 py-2">
                    <Award size={17} className="text-violet-600" />

                    <span className="text-sm font-extrabold tabular-nums text-violet-800">
                      {Number(s.marks ?? 0)} / {Number((s.assignments as Assignment | null)?.max_marks ?? 0)}
                    </span>
                  </div>
                </div>
              </div>

              {s.status === 'reviewed' && (
                <div className="flex items-center gap-2 border-t border-emerald-100 bg-emerald-50/60 px-5 py-3">
                  <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                  <p className="text-xs font-semibold text-emerald-700">
                    Your paper has been reviewed by the teacher.
                  </p>
                </div>
              )}

              {s.status === 'rejected' && s.feedback && (
                <div className="flex items-start gap-2 border-t border-rose-100 bg-rose-50/60 px-5 py-3">
                  <Info size={15} className="mt-0.5 shrink-0 text-rose-600" />
                  <p className="text-xs leading-5 text-rose-700">
                    {s.feedback}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

    </div>
  )
}
