
import { useState, type FormEvent } from 'react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import {
  Button, Field, Input, Select, Textarea, Dialog, Alert, EmptyState, StatusBadge,
} from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { pickerPeriods, periodLabel, formatColombo, colomboNow } from '../../lib/billing'
import { colomboToIso, isoToColomboLocal } from '../../lib/time'
import {
  ClipboardList,
  Plus,
  BookOpen,
  CalendarDays,
  Clock3,
  Award,
  FileText,
  Pencil,
  Power,
  PowerOff,
  Filter,
  GraduationCap,
  X,
  CheckCircle2,
} from 'lucide-react'

interface Form {
  id?: string
  course_id: string
  title: string
  instructions: string
  billing_year: number
  billing_month: number
  deadline: string
  max_marks: string
  is_active: boolean
}

export function AdminAssignments() {
  const { data: courses } = useAsync(() => adminApi.listCourses(), [])
  const { data: assignments, loading, error, reload } = useAsync(() => adminApi.listAssignments(), [])
  const [courseFilter, setCourseFilter] = useState('all')
  const [editing, setEditing] = useState<Form | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const { data: submissions } = useAsync(async () => {
    return adminApi.listSubmissionCounts()
  }, [])

  const pendingCount = new Map<string, number>()
  for (const s of (submissions ?? []) as Array<{ assignment_id: string; status: string }>) {
    if (s.status === 'pending') pendingCount.set(s.assignment_id, (pendingCount.get(s.assignment_id) ?? 0) + 1)
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    setFormError(null)
    if (!editing.course_id) return setFormError('Select a course.')
    if (!editing.title.trim()) return setFormError('Title is required.')
    if (!editing.instructions.trim()) return setFormError('Instructions are required.')
    const max = Number(editing.max_marks)
    if (!Number.isFinite(max) || max <= 0) return setFormError('Max marks must be a positive number.')
    setBusy(true)
    try {
      await adminApi.saveAssignment({
        id: editing.id,
        course_id: editing.course_id,
        title: editing.title.trim(),
        instructions: editing.instructions.trim(),
        billing_year: editing.billing_year,
        billing_month: editing.billing_month,
        deadline: editing.deadline ? colomboToIso(editing.deadline) : null,
        max_marks: max,
        is_active: editing.is_active,
      })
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

  const visible = (assignments ?? []).filter((a) => courseFilter === 'all' || a.course_id === courseFilter)

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <ClipboardList size={14} />
              Assignment Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Assignments
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Create and manage course assignments, billing periods, deadlines and student submissions.
              Students see assignments only for months they have paid.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <FileText size={30} strokeWidth={1.5} />
          </div>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <ClipboardList size={21} />
            </div>
            <span className="text-xs font-semibold text-violet-600">Assignments</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">
            {visible.length}
          </p>
          <p className="mt-1 text-sm text-slate-500">Assignments in selected course</p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock3 size={21} />
            </div>
            <span className="text-xs font-semibold text-amber-600">Awaiting review</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">
            {visible.reduce((total, a) => total + (pendingCount.get(a.id) ?? 0), 0)}
          </p>
          <p className="mt-1 text-sm text-slate-500">Pending student submissions</p>
        </div>

        <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <GraduationCap size={21} />
            </div>
            <span className="text-xs font-semibold text-indigo-600">Courses</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">
            {(courses ?? []).length}
          </p>
          <p className="mt-1 text-sm text-slate-500">Available courses</p>
        </div>
      </div>

      {actionError && <Alert kind="error">{actionError}</Alert>}
      {courses?.length === 0 && (
        <Alert kind="info">
          Create a course first — assignments belong to a course.
        </Alert>
      )}

      <section className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">All assignments</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage assignment papers and review pending submissions.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <div className="w-full sm:w-56">
              <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                <Filter size={14} className="text-violet-600" />
                Filter by course
              </label>
              <Select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="w-full"
                aria-label="Filter by course"
              >
                <option value="all">All courses</option>
                {(courses ?? []).map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </Select>
            </div>

            <div className="sm:self-end">
              <Button
                disabled={(courses ?? []).length === 0}
                onClick={() => {
                  const p = colomboNow()
                  setEditing({
                    course_id: courses?.[0]?.id ?? '',
                    title: '',
                    instructions: '',
                    billing_year: p.year,
                    billing_month: p.month,
                    deadline: '',
                    max_marks: '50',
                    is_active: true,
                  })
                }}
              >
                <Plus size={17} />
                New assignment
              </Button>
            </div>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <EmptyState
              title="No assignments yet"
              description="Create the first paper assignment for your courses."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/80">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-4">Assignment</th>
                      <th className="px-5 py-4">Course</th>
                      <th className="px-5 py-4">Billing month</th>
                      <th className="px-5 py-4">Deadline</th>
                      <th className="px-5 py-4">Max marks</th>
                      <th className="px-5 py-4">Pending reviews</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {visible.map((a) => (
                      <tr key={a.id} className="transition-colors hover:bg-violet-50/30">
                        <td className="max-w-sm px-5 py-4">
                          <span className="block truncate font-semibold text-slate-800">
                            {a.title}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          <span className="flex items-center gap-2">
                            <BookOpen size={14} className="shrink-0 text-violet-500" />
                            {a.courses?.title}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          <span className="flex items-center gap-2">
                            <CalendarDays size={14} className="text-violet-500" />
                            {periodLabel(a.billing_year, a.billing_month)}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                          {a.deadline ? formatColombo(a.deadline) : 'No deadline'}
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-700">
                          <span className="flex items-center gap-1.5">
                            <Award size={14} className="text-indigo-500" />
                            {Number(a.max_marks ?? 0)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status="pending">
                            {String(pendingCount.get(a.id) ?? 0)}
                          </StatusBadge>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={a.is_active ? 'active' : 'removed'}>
                            {a.is_active ? 'active' : 'inactive'}
                          </StatusBadge>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                setEditing({
                                  id: a.id,
                                  course_id: a.course_id,
                                  title: a.title,
                                  instructions: a.instructions,
                                  billing_year: a.billing_year,
                                  billing_month: a.billing_month,
                                  deadline: a.deadline ? isoToColomboLocal(a.deadline) : '',
                                  max_marks: String(Number(a.max_marks ?? 50)),
                                  is_active: a.is_active,
                                })
                              }
                            >
                              <Pencil size={13} />
                              Edit
                            </Button>

                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => void adminApi.saveAssignment({ id: a.id, is_active: !a.is_active }).then(reload).catch((e) => setActionError(errMessage(e)))}
                            >
                              {a.is_active ? <PowerOff size={13} /> : <Power size={13} />}
                              {a.is_active ? 'Deactivate' : 'Activate'}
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
              {visible.map((a) => (
                <article
                  key={a.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-100 bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                          <FileText size={12} />
                          Assignment
                        </span>
                        <StatusBadge status={a.is_active ? 'active' : 'removed'}>
                          {a.is_active ? 'active' : 'inactive'}
                        </StatusBadge>
                      </div>

                      <h3 className="break-words text-base font-bold text-slate-900">
                        {a.title}
                      </h3>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <BookOpen size={13} className="text-violet-500" />
                        {a.courses?.title}
                      </p>
                    </div>

                    <StatusBadge status="pending">
                      {String(pendingCount.get(a.id) ?? 0)} pending
                    </StatusBadge>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <CalendarDays size={13} />
                        Billing month
                      </span>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {periodLabel(a.billing_year, a.billing_month)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <Award size={13} />
                        Max marks
                      </span>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {Number(a.max_marks ?? 0)}
                      </p>
                    </div>

                    <div className="col-span-2 rounded-xl bg-slate-50 p-3 sm:col-span-1">
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <Clock3 size={13} />
                        Deadline
                      </span>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {a.deadline ? formatColombo(a.deadline) : 'No deadline'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-slate-100 p-4">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setEditing({
                          id: a.id,
                          course_id: a.course_id,
                          title: a.title,
                          instructions: a.instructions,
                          billing_year: a.billing_year,
                          billing_month: a.billing_month,
                          deadline: a.deadline ? isoToColomboLocal(a.deadline) : '',
                          max_marks: String(Number(a.max_marks ?? 50)),
                          is_active: a.is_active,
                        })
                      }
                    >
                      <Pencil size={13} />
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => void adminApi.saveAssignment({ id: a.id, is_active: !a.is_active }).then(reload).catch((e) => setActionError(errMessage(e)))}
                    >
                      {a.is_active ? <PowerOff size={13} /> : <Power size={13} />}
                      {a.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit assignment' : 'New assignment'}
      >
        {editing && (
          <form onSubmit={save} className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                <ClipboardList size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {editing.id ? 'Update assignment details' : 'Create a new assignment'}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Configure the course, billing period and submission deadline.
                </p>
              </div>
            </div>

            {formError && <Alert kind="error">{formError}</Alert>}

            <Field label="Course" htmlFor="asgCourse" required>
              <Select
                id="asgCourse"
                value={editing.course_id}
                onChange={(e) => setEditing({ ...editing, course_id: e.target.value })}
                required
              >
                {(courses ?? []).map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </Select>
            </Field>

            <Field label="Assignment title" htmlFor="asgTitle" required>
              <Input
                id="asgTitle"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Enter assignment title"
              />
            </Field>

            <Field label="Instructions" htmlFor="asgInstr" required>
              <Textarea
                id="asgInstr"
                required
                className="min-h-24"
                value={editing.instructions}
                onChange={(e) => setEditing({ ...editing, instructions: e.target.value })}
                placeholder="Write instructions for students..."
              />
            </Field>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-4 flex items-center gap-2">
                <CalendarDays size={17} className="text-violet-600" />
                <h3 className="text-sm font-bold text-slate-800">Billing period & marks</h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field label="Billing year" htmlFor="asgYear" required>
                  <Select
                    id="asgYear"
                    value={String(editing.billing_year)}
                    onChange={(e) => setEditing({ ...editing, billing_year: Number(e.target.value) })}
                  >
                    {pickerPeriods(12, 18, { year: editing.billing_year, month: editing.billing_month })
                      .map((p) => p.year)
                      .filter((y, i, a) => a.indexOf(y) === i)
                      .map((y) => <option key={y} value={y}>{y}</option>)}
                  </Select>
                </Field>

                <Field label="Billing month" htmlFor="asgMonth" required>
                  <Select
                    id="asgMonth"
                    value={String(editing.billing_month)}
                    onChange={(e) => setEditing({ ...editing, billing_month: Number(e.target.value) })}
                  >
                    {pickerPeriods(12, 18, { year: editing.billing_year, month: editing.billing_month })
                      .filter((p) => p.year === editing.billing_year)
                      .map((p) => <option key={p.month} value={p.month}>{periodLabel(p.year, p.month).replace(` ${p.year}`, '')}</option>)}
                  </Select>
                </Field>

                <Field label="Max marks" htmlFor="asgMax" required>
                  <Input
                    id="asgMax"
                    type="number"
                    min="1"
                    step="0.5"
                    required
                    value={editing.max_marks}
                    onChange={(e) => setEditing({ ...editing, max_marks: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <Field label="Deadline (optional, Sri Lanka time)" htmlFor="asgDeadline">
              <Input
                id="asgDeadline"
                type="datetime-local"
                value={editing.deadline}
                onChange={(e) => setEditing({ ...editing, deadline: e.target.value })}
              />
            </Field>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-violet-200">
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={19} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-800">Active assignment</span>
                  <span className="mt-0.5 block text-xs text-slate-500">Allow students to access this assignment.</span>
                </span>
              </span>

              <input
                type="checkbox"
                checked={editing.is_active}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 accent-violet-600"
              />
            </label>

            <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                <X size={15} />
                Cancel
              </Button>

              <Button type="submit" loading={busy}>
                {editing.id ? <CheckCircle2 size={16} /> : <Plus size={16} />}
                {editing.id ? 'Save changes' : 'Create assignment'}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  )
}
