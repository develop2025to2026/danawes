
import { useState, type FormEvent } from 'react'
import {
  Video,
  CalendarDays,
  Clock3,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Power,
  PowerOff,
  Link2,
  ShieldCheck,
  CalendarClock,
  ClipboardCheck,
  Check,
} from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import {
  Button, Field, Input, Select, Textarea, Dialog, Alert, EmptyState, StatusBadge,
} from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { assertHttpsUrl } from '../../lib/validators'
import { pickerPeriods, periodLabel, colomboNow } from '../../lib/billing'
import { colomboToIso, isoToColomboLocal } from '../../lib/time'
import type { LiveClass, Student } from '../../lib/types'

interface LiveForm {
  id?: string
  course_id: string
  title: string
  description: string
  meeting_url: string
  billing_year: number
  billing_month: number
  scheduled_start: string
  scheduled_end: string
  access_minutes_before: number
  is_active: boolean
  is_homework_day: boolean
}

export function AdminLive() {
  const { data: courses } = useAsync(() => adminApi.listCourses(), [])
  const { data: classes, loading, error, reload } = useAsync(() => adminApi.listLiveClasses(), [])
  const [courseFilter, setCourseFilter] = useState('all')
  const [editing, setEditing] = useState<LiveForm | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<LiveClass | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  // ------------------------------------------------------------------
  // Homework clearance manager (migration 0010): mark which approved
  // students' homework the teacher already checked on WhatsApp for a
  // course + billing month. Homework-checking-day classes require this.
  // ------------------------------------------------------------------
  const [hwOpen, setHwOpen] = useState(false)
  const [hwBusy, setHwBusy] = useState(false)
  const [hwError, setHwError] = useState<string | null>(null)
  const [hwCourseId, setHwCourseId] = useState('')
  const [hwPeriod, setHwPeriod] = useState('')
  const [hwStudents, setHwStudents] = useState<Student[]>([])
  const [hwCleared, setHwCleared] = useState<Set<string>>(new Set())

  async function loadHomeworkList(courseId: string, period: string) {
    setHwError(null)
    if (!courseId || !period) return
    setHwBusy(true)
    try {
      const [y, m] = period.split('-')
      const { rows } = await adminApi.listStudents('', 'approved', 0)
      const cleared = await adminApi.listHomeworkClearances(courseId, Number(y), Number(m))
      setHwStudents(rows)
      setHwCleared(new Set(cleared))
    } catch (e) {
      setHwError(errMessage(e))
      setHwStudents([])
      setHwCleared(new Set())
    } finally {
      setHwBusy(false)
    }
  }

  function openHomework() {
    const p = colomboNow()
    const courseId = hwCourseId || courses?.[0]?.id || ''
    const period = hwPeriod || `${p.year}-${String(p.month).padStart(2, '0')}`
    setHwCourseId(courseId)
    setHwPeriod(period)
    setHwOpen(true)
    void loadHomeworkList(courseId, period)
  }

  async function toggleClearance(userId: string) {
    setHwError(null)
    const [y, m] = hwPeriod.split('-')
    setHwBusy(true)
    try {
      await adminApi.setHomeworkClearance({
        userId,
        courseId: hwCourseId,
        year: Number(y),
        month: Number(m),
        cleared: !hwCleared.has(userId),
      })
      setHwCleared((prev) => {
        const next = new Set(prev)
        if (next.has(userId)) next.delete(userId)
        else next.add(userId)
        return next
      })
    } catch (e) {
      setHwError(errMessage(e))
    } finally {
      setHwBusy(false)
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    setFormError(null)
    if (!editing.course_id) return setFormError('Select a course.')
    if (!editing.title.trim()) return setFormError('Title is required.')
    if (!assertHttpsUrl(editing.meeting_url.trim())) {
      return setFormError('Enter a valid https:// meeting link (Zoom/Google Meet).')
    }
    if (!editing.scheduled_start || !editing.scheduled_end) return setFormError('Set the schedule start and end (Colombo time).')
    if (colomboToIso(editing.scheduled_end) <= colomboToIso(editing.scheduled_start)) {
      return setFormError('The end time must be after the start time.')
    }
    setBusy(true)
    try {
      await adminApi.saveLiveClass(
        {
          id: editing.id,
          course_id: editing.course_id,
          title: editing.title.trim(),
          description: editing.description.trim() || null,
          billing_year: editing.billing_year,
          billing_month: editing.billing_month,
          scheduled_start: colomboToIso(editing.scheduled_start),
          scheduled_end: colomboToIso(editing.scheduled_end),
          access_minutes_before: editing.access_minutes_before,
          is_active: editing.is_active,
          is_homework_day: editing.is_homework_day,
        },
        editing.meeting_url.trim(),
      )
      setEditing(null)
      reload()
    } catch (err) {
      setFormError(errMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingState />
  if (error) return <ErrorState message={error} onRetry={reload} />

  const visible = (classes ?? []).filter((c) => courseFilter === 'all' || c.course_id === courseFilter)

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <Video size={14} />
              Class Management
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Live Classes
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Schedule sessions in Sri Lanka time. Meeting links are stored server-side and released only to
              authorized students during the access window.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <CalendarClock size={32} strokeWidth={1.5} />
          </div>
        </div>
      </header>

      {actionError && <Alert kind="error">{actionError}</Alert>}

      {courses?.length === 0 && (
        <Alert kind="info">Create a course first — live classes belong to a course.</Alert>
      )}

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Scheduled sessions</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your online classes and meeting schedules.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full sm:w-52"
              aria-label="Filter by course"
            >
              <option value="all">All courses</option>
              {(courses ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </Select>

            <Button
              variant="secondary"
              disabled={(courses ?? []).length === 0}
              onClick={openHomework}
            >
              <span className="inline-flex items-center gap-2">
                <ClipboardCheck size={16} />
                Homework ✔
              </span>
            </Button>

            <Button
              disabled={(courses ?? []).length === 0}
              onClick={() => {
                const now = new Date(+new Date() + 3600 * 1000)
                const local = isoToColomboLocal(now.toISOString())
                const end = isoToColomboLocal(new Date(+new Date() + 2 * 3600 * 1000).toISOString())
                const p = colomboNow()
                setEditing({
                  course_id: courses?.[0]?.id ?? '',
                  title: '',
                  description: '',
                  meeting_url: '',
                  billing_year: p.year,
                  billing_month: p.month,
                  scheduled_start: local,
                  scheduled_end: end,
                  access_minutes_before: 15,
                  is_active: true,
                  is_homework_day: false,
                })
              }}
            >
              <span className="inline-flex items-center gap-2">
                <Plus size={16} />
                New live class
              </span>
            </Button>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <EmptyState
              title="No live classes yet"
              description="Scheduled sessions will appear here once created."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/80">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-4">Class</th>
                      <th className="px-5 py-4">Course</th>
                      <th className="px-5 py-4">Billing month</th>
                      <th className="px-5 py-4">Schedule</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {visible.map((c) => (
                      <tr key={c.id} className="transition-colors hover:bg-violet-50/30">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                              <Video size={18} />
                            </div>
                            <span className="font-semibold text-slate-800">{c.title}</span>
                            {c.is_homework_day && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                HW check
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {c.courses?.title}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {periodLabel(c.billing_year, c.billing_month)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-start gap-2">
                            <CalendarDays size={15} className="mt-0.5 shrink-0 text-violet-500" />
                            <span className="text-xs leading-5 text-slate-600">
                              {formatLocalColombo(c.scheduled_start)}
                              <span className="mx-1 text-slate-400">→</span>
                              {formatLocalColombo(c.scheduled_end)}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={c.is_active ? 'active' : 'removed'}>
                            {c.is_active ? 'active' : 'inactive'}
                          </StatusBadge>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={async () => {
                                const link = await adminApi.getLiveLink(c.id).catch(() => '')
                                setEditing({
                                  id: c.id,
                                  course_id: c.course_id,
                                  title: c.title,
                                  description: c.description ?? '',
                                  meeting_url: link,
                                  billing_year: c.billing_year,
                                  billing_month: c.billing_month,
                                  scheduled_start: isoToColomboLocal(c.scheduled_start),
                                  scheduled_end: isoToColomboLocal(c.scheduled_end),
                                  access_minutes_before: c.access_minutes_before,
                                  is_active: c.is_active,
                                  is_homework_day: c.is_homework_day ?? false,
                                })
                              }}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Pencil size={13} />
                                Edit
                              </span>
                            </Button>

                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                void adminApi
                                  .getLiveLink(c.id)
                                  .catch(() => 'https://example.com')
                                  .then((link) => adminApi.saveLiveClass({ id: c.id, is_active: !c.is_active } as Partial<LiveClass> & { id?: string }, link))
                                  .then(reload)
                                  .catch((e) => setActionError(errMessage(e)))
                              }
                            >
                              <span className="inline-flex items-center gap-1.5">
                                {c.is_active ? <PowerOff size={13} /> : <Power size={13} />}
                                {c.is_active ? 'Deactivate' : 'Activate'}
                              </span>
                            </Button>

                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => setDeleting(c)}
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Trash2 size={13} />
                                Delete
                              </span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-3 md:hidden">
              {visible.map((c) => (
                <article key={c.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <Video size={20} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="break-words font-bold text-slate-900">{c.title}</h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <BookOpen size={12} />
                          {c.courses?.title}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={c.is_active ? 'active' : 'removed'}>
                      {c.is_active ? 'active' : 'inactive'}
                    </StatusBadge>
                  </div>

                  <div className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-xs font-medium text-slate-500">Billing month</span>
                      <span className="font-medium text-slate-700">
                        {periodLabel(c.billing_year, c.billing_month)}
                      </span>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <CalendarDays size={14} className="text-violet-500" />
                        Class schedule
                      </div>
                      <p className="text-xs leading-5 text-slate-600">
                        {formatLocalColombo(c.scheduled_start)}
                        <span className="mx-1.5 text-violet-400">→</span>
                        {formatLocalColombo(c.scheduled_end)}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          const link = await adminApi.getLiveLink(c.id).catch(() => '')
                          setEditing({
                            id: c.id,
                            course_id: c.course_id,
                            title: c.title,
                            description: c.description ?? '',
                            meeting_url: link,
                            billing_year: c.billing_year,
                            billing_month: c.billing_month,
                            scheduled_start: isoToColomboLocal(c.scheduled_start),
                            scheduled_end: isoToColomboLocal(c.scheduled_end),
                            access_minutes_before: c.access_minutes_before,
                            is_active: c.is_active,
                            is_homework_day: c.is_homework_day ?? false,
                          })
                        }}
                      >
                        <Pencil size={13} />
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          void adminApi
                            .getLiveLink(c.id)
                            .catch(() => 'https://example.com')
                            .then((link) => adminApi.saveLiveClass({ id: c.id, is_active: !c.is_active } as Partial<LiveClass> & { id?: string }, link))
                            .then(reload)
                            .catch((e) => setActionError(errMessage(e)))
                        }
                      >
                        {c.is_active ? <PowerOff size={13} /> : <Power size={13} />}
                        {c.is_active ? 'Deactivate' : 'Activate'}
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setDeleting(c)}
                      >
                        <Trash2 size={13} />
                        Delete
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit live class' : 'New live class'}>
        {editing && (
          <form onSubmit={save} className="max-h-[75vh] space-y-5 overflow-y-auto px-1">
            <div className="rounded-xl border border-violet-100 bg-violet-50/70 p-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-violet-800">
                <Video size={16} />
                Live class details
              </div>
              <p className="mt-1 text-xs leading-5 text-violet-700/80">
                Configure the course, meeting link and schedule for this session.
              </p>
            </div>

            {formError && <Alert kind="error">{formError}</Alert>}

            <Field label="Course" htmlFor="liveCourse" required>
              <Select id="liveCourse" value={editing.course_id} onChange={(e) => setEditing({ ...editing, course_id: e.target.value })} required>
                {(courses ?? []).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </Select>
            </Field>

            <Field label="Class title" htmlFor="liveTitle" required>
              <Input id="liveTitle" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Enter class title" />
            </Field>

            <Field label="Description (optional)" htmlFor="liveDesc">
              <Textarea id="liveDesc" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Add class details..." />
            </Field>

            <Field label="Meeting link (Zoom / Google Meet, https only)" htmlFor="liveUrl" required>
              <Input id="liveUrl" required value={editing.meeting_url} onChange={(e) => setEditing({ ...editing, meeting_url: e.target.value })} placeholder="https://…" />
            </Field>

            <div className="flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3">
              <Link2 size={16} className="mt-0.5 shrink-0 text-indigo-600" />
              <p className="text-xs leading-5 text-indigo-800">
                Meeting links are stored securely and released only to eligible students during the access window.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <CalendarDays size={16} className="text-violet-600" />
                Billing period
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Billing year" htmlFor="liveYear" required>
                  <Select id="liveYear" value={String(editing.billing_year)} onChange={(e) => setEditing({ ...editing, billing_year: Number(e.target.value) })}>
                    {pickerPeriods(12, 18, { year: editing.billing_year, month: editing.billing_month })
                      .map((p) => p.year)
                      .filter((y, i, a) => a.indexOf(y) === i)
                      .map((y) => <option key={y} value={y}>{y}</option>)}
                  </Select>
                </Field>

                <Field label="Billing month" htmlFor="liveMonth" required>
                  <Select id="liveMonth" value={String(editing.billing_month)} onChange={(e) => setEditing({ ...editing, billing_month: Number(e.target.value) })}>
                    {pickerPeriods(12, 18, { year: editing.billing_year, month: editing.billing_month })
                      .filter((p) => p.year === editing.billing_year)
                      .map((p) => <option key={p.month} value={p.month}>{periodLabel(p.year, p.month).replace(` ${p.year}`, '')}</option>)}
                  </Select>
                </Field>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <Clock3 size={16} className="text-violet-600" />
                Class schedule
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Start (Sri Lanka time)" htmlFor="liveStart" required>
                  <Input id="liveStart" type="datetime-local" required value={editing.scheduled_start} onChange={(e) => setEditing({ ...editing, scheduled_start: e.target.value })} />
                </Field>

                <Field label="End (Sri Lanka time)" htmlFor="liveEnd" required>
                  <Input id="liveEnd" type="datetime-local" required value={editing.scheduled_end} onChange={(e) => setEditing({ ...editing, scheduled_end: e.target.value })} />
                </Field>
              </div>
            </div>

            <Field label="Join window opens (minutes before start)" htmlFor="liveWindow" required>
              <Input id="liveWindow" type="number" min="0" max="240" required value={String(editing.access_minutes_before)} onChange={(e) => setEditing({ ...editing, access_minutes_before: Number(e.target.value) })} />
            </Field>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 transition-colors hover:bg-violet-50/50">
              <input
                type="checkbox"
                checked={editing.is_active}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 accent-violet-600"
              />
              <span className="flex-1">
                <span className="block font-semibold text-slate-800">Active</span>
                <span className="mt-0.5 block text-xs text-slate-500">Enable this live class for eligible students.</span>
              </span>
              <StatusBadge status={editing.is_active ? 'active' : 'removed'}>
                {editing.is_active ? 'active' : 'inactive'}
              </StatusBadge>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm text-slate-700 transition-colors hover:bg-amber-50">
              <input
                type="checkbox"
                checked={editing.is_homework_day}
                onChange={(e) => setEditing({ ...editing, is_homework_day: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 accent-amber-600"
              />
              <span className="flex-1">
                <span className="block font-semibold text-slate-800">Homework-checking day</span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  Students also need a monthly homework clearance to join this session
                  (paid students join normally otherwise).
                </span>
              </span>
            </label>

            <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-amber-600" />
              <p className="text-xs leading-5 text-amber-800">
                Note: the join link is delivered through a server function that re-checks course-month payment
                and the window at the moment the student taps Join.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={busy}>
                {editing.id ? 'Save changes' : 'Create class'}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete live class">
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600">
              <Trash2 size={19} />
            </div>
            <div>
              <p className="font-semibold text-rose-900">Confirm deletion</p>
              <p className="mt-1 text-sm leading-6 text-rose-800">
                Delete <strong>{deleting?.title}</strong> and its stored meeting link? Students will no longer
                see this class in their schedule. This cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleteBusy}
              onClick={() => {
                if (!deleting) return
                setDeleteBusy(true)
                void adminApi
                  .deleteLiveClass(deleting.id)
                  .then(() => {
                    setDeleting(null)
                    reload()
                  })
                  .catch((e) => setActionError(errMessage(e)))
                  .finally(() => setDeleteBusy(false))
              }}
            >
              <span className="inline-flex items-center gap-2">
                <Trash2 size={15} />
                Delete class
              </span>
            </Button>
          </div>
        </div>
      </Dialog>
      {/* Homework clearance manager (0010) */}
      <Dialog open={hwOpen} onClose={() => !hwBusy && setHwOpen(false)} title="Homework checks — monthly clearance" wide>
        <div className="space-y-5">
          <p className="text-sm leading-6 text-slate-600">
            Homework is checked on <strong>WhatsApp</strong>, not in this portal. Tick each student whose
            monthly homework you already checked — only they can join a <strong>homework-checking</strong> live class
            for that course + month (payment still required separately).
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              value={hwCourseId}
              onChange={(e) => {
                setHwCourseId(e.target.value)
                void loadHomeworkList(e.target.value, hwPeriod)
              }}
              className="w-full"
              aria-label="Course for homework checks"
            >
              <option value="">Select course…</option>
              {(courses ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </Select>

            <Select
              value={hwPeriod}
              onChange={(e) => {
                setHwPeriod(e.target.value)
                void loadHomeworkList(hwCourseId, e.target.value)
              }}
              className="w-full"
              aria-label="Billing month for homework checks"
            >
              <option value="">Select billing month…</option>
              {pickerPeriods(12, 6).map((p) => (
                <option key={`${p.year}-${p.month}`} value={`${p.year}-${String(p.month).padStart(2, '0')}`}>
                  {periodLabel(p.year, p.month)}
                </option>
              ))}
            </Select>
          </div>

          {hwError && <Alert kind="error">{hwError}</Alert>}

          {!hwCourseId || !hwPeriod ? (
            <Alert kind="info">Select a course and a billing month to list students.</Alert>
          ) : hwBusy && hwStudents.length === 0 ? (
            <LoadingState label="Loading students…" />
          ) : hwStudents.length === 0 ? (
            <EmptyState title="No approved students" description="Approve registrations first." />
          ) : (
            <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200">
              {hwStudents.map((s) => {
                const profile = s.profiles as { full_name?: string } | undefined
                const cleared = hwCleared.has(s.user_id)
                return (
                  <button
                    key={s.user_id}
                    type="button"
                    disabled={hwBusy}
                    onClick={() => void toggleClearance(s.user_id)}
                    className={`flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left transition last:border-0 hover:bg-amber-50/60 ${cleared ? 'bg-amber-50/50' : ''}`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${cleared ? 'border-amber-500 bg-amber-500 text-white' : 'border-slate-300 bg-white text-transparent'}`}
                    >
                      <Check size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-slate-800">
                        {profile?.full_name ?? '—'}
                      </span>
                      <span className="block truncate text-xs text-slate-500">{s.phone}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-slate-500">
                      {cleared ? 'checked ✓' : '—'}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button variant="ghost" onClick={() => setHwOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}

function formatLocalColombo(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso))
}
