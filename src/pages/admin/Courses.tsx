
import { useState, type FormEvent } from 'react'
import {
  BookOpen,
  Plus,
  Pencil,
  Power,
  PowerOff,
  Trash2,
  GraduationCap,
  Wallet,
  Image as ImageIcon,
  ShieldCheck,
} from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import {
  Button, Field, Input, Textarea, Dialog, Alert, EmptyState, StatusBadge,
} from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { formatLKR } from '../../lib/billing'
import type { Course } from '../../lib/types'

interface CourseForm {
  title: string
  description: string
  grade_label: string
  monthly_fee_lkr: string
  cover_url: string
  is_active: boolean
  id?: string
}

const EMPTY: CourseForm = {
  title: '',
  description: '',
  grade_label: '',
  monthly_fee_lkr: '2500',
  cover_url: '',
  is_active: true,
}

export function AdminCourses() {
  const { data: courses, loading, error, reload } = useAsync(() => adminApi.listCourses(), [])
  const [editing, setEditing] = useState<CourseForm | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState<Course | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  function requestDelete(course: Course) {
    setFormError(null)
    setDeleting(course)
  }

  function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    void adminApi
      .deleteCourse(deleting.id)
      .then(() => {
        setDeleting(null)
        reload()
      })
      .catch((e) => setFormError(errMessage(e)))
      .finally(() => setDeleteBusy(false))
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    setFormError(null)
    if (!editing.title.trim() || !editing.description.trim() || !editing.grade_label.trim()) {
      setFormError('Title, description and grade/year are required.')
      return
    }
    const fee = Number(editing.monthly_fee_lkr)
    if (!Number.isFinite(fee) || fee < 0) {
      setFormError('Monthly fee must be a non-negative number.')
      return
    }
    if (editing.cover_url && !/^https:\/\//.test(editing.cover_url.trim())) {
      setFormError('Cover image URL must start with https:// (leave empty when not using an image).')
      return
    }
    setBusy(true)
    try {
      await adminApi.saveCourse({
        id: editing.id,
        title: editing.title.trim(),
        description: editing.description.trim(),
        grade_label: editing.grade_label.trim(),
        monthly_fee_lkr: fee,
        cover_url: editing.cover_url.trim() || null,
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

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <GraduationCap size={14} />
              Course Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Courses
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Publish and maintain the course catalog. Monthly fees apply per billing month.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:items-end">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
              <BookOpen size={31} strokeWidth={1.5} />
            </div>

            <Button onClick={() => setEditing({ ...EMPTY })}>
              <span className="inline-flex items-center gap-2">
                <Plus size={16} />
                New course
              </span>
            </Button>
          </div>
        </div>
      </header>

      {formError && <Alert kind="error">{formError}</Alert>}

      {courses && courses.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <EmptyState
            title="No courses yet"
            description="Create the first course — it will appear on the public website once active."
          />
          <div className="mt-4 flex justify-center">
            <Button onClick={() => setEditing({ ...EMPTY })}>
              <span className="inline-flex items-center gap-2">
                <Plus size={15} />
                Create first course
              </span>
            </Button>
          </div>
        </div>
      )}

      {courses && courses.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Course catalog</h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage your published and unpublished courses.
              </p>
            </div>

            <span className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
              {courses.length} courses
            </span>
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-4">Course</th>
                    <th className="px-5 py-4">Grade</th>
                    <th className="px-5 py-4">Fee / month</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {courses.map((c: Course) => (
                    <tr key={c.id} className="transition-colors hover:bg-violet-50/30">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-violet-100 bg-violet-50 text-violet-600">
                            {c.cover_url ? (
                              <img
                                src={c.cover_url}
                                alt={c.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <BookOpen size={20} />
                            )}
                          </div>

                          <span className="font-semibold text-slate-800">{c.title}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 text-slate-600">
                          <GraduationCap size={15} className="text-violet-500" />
                          {c.grade_label}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-semibold text-slate-800">
                          {formatLKR(c.monthly_fee_lkr)}
                        </span>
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
                            onClick={() =>
                              setEditing({
                                id: c.id,
                                title: c.title,
                                description: c.description,
                                grade_label: c.grade_label,
                                monthly_fee_lkr: String(Number(c.monthly_fee_lkr)),
                                cover_url: c.cover_url ?? '',
                                is_active: c.is_active,
                              })
                            }
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Pencil size={13} />
                              Edit
                            </span>
                          </Button>

                          <Button
                            size="sm"
                            variant={c.is_active ? 'ghost' : 'success'}
                            loading={busy}
                            onClick={() => void adminApi.saveCourse({ id: c.id, is_active: !c.is_active }).then(reload).catch((e) => setFormError(errMessage(e)))}
                          >
                            <span className="inline-flex items-center gap-1.5">
                              {c.is_active ? <PowerOff size={13} /> : <Power size={13} />}
                              {c.is_active ? 'Deactivate' : 'Activate'}
                            </span>
                          </Button>

                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => requestDelete(c)}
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

          <div className="grid gap-4 sm:grid-cols-2 md:hidden">
            {courses.map((c: Course) => (
              <article
                key={c.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {c.cover_url ? (
                  <div className="h-36 overflow-hidden bg-slate-100">
                    <img
                      src={c.cover_url}
                      alt={c.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-28 items-center justify-center bg-gradient-to-br from-violet-50 to-indigo-50">
                    <BookOpen size={34} className="text-violet-400" />
                  </div>
                )}

                <div className="space-y-4 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-bold text-slate-900">{c.title}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                        <GraduationCap size={14} className="text-violet-500" />
                        {c.grade_label}
                      </p>
                    </div>

                    <StatusBadge status={c.is_active ? 'active' : 'removed'}>
                      {c.is_active ? 'active' : 'inactive'}
                    </StatusBadge>
                  </div>

                  <div className="rounded-xl bg-violet-50/70 p-3">
                    <p className="text-xs font-medium text-violet-600">Monthly fee</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {formatLKR(c.monthly_fee_lkr)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setEditing({
                          id: c.id,
                          title: c.title,
                          description: c.description,
                          grade_label: c.grade_label,
                          monthly_fee_lkr: String(Number(c.monthly_fee_lkr)),
                          cover_url: c.cover_url ?? '',
                          is_active: c.is_active,
                        })
                      }
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Pencil size={13} />
                        Edit
                      </span>
                    </Button>

                    <Button
                      size="sm"
                      variant={c.is_active ? 'ghost' : 'success'}
                      loading={busy}
                      onClick={() => void adminApi.saveCourse({ id: c.id, is_active: !c.is_active }).then(reload).catch((e) => setFormError(errMessage(e)))}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {c.is_active ? <PowerOff size={13} /> : <Power size={13} />}
                        {c.is_active ? 'Deactivate' : 'Activate'}
                      </span>
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => requestDelete(c)}
                    >
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit course' : 'New course'}
      >
        {editing && (
          <form onSubmit={save} className="max-h-[75vh] space-y-5 overflow-y-auto px-1">
            <div className="rounded-xl border border-violet-100 bg-violet-50/70 p-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-violet-800">
                <BookOpen size={16} />
                Course information
              </div>
              <p className="mt-1 text-xs leading-5 text-violet-700/80">
                Enter the course details, grade and monthly fee.
              </p>
            </div>

            {formError && <Alert kind="error">{formError}</Alert>}

            <Field label="Course title" htmlFor="courseTitle" required>
              <Input
                id="courseTitle"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Enter course title"
              />
            </Field>

            <Field label="Description (shown on the public website)" htmlFor="courseDesc" required>
              <Textarea
                id="courseDesc"
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Describe this course..."
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Grade / O/L year label"
                htmlFor="courseGrade"
                required
                hint='e.g. "O/L 2027"'
              >
                <Input
                  id="courseGrade"
                  required
                  value={editing.grade_label}
                  onChange={(e) => setEditing({ ...editing, grade_label: e.target.value })}
                  placeholder="O/L 2027"
                />
              </Field>

              <Field label="Monthly fee (LKR)" htmlFor="courseFee" required>
                <Input
                  id="courseFee"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={editing.monthly_fee_lkr}
                  onChange={(e) => setEditing({ ...editing, monthly_fee_lkr: e.target.value })}
                  placeholder="2500"
                />
              </Field>
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-800">
                <Wallet size={16} />
                Monthly pricing
              </div>
              <p className="text-xs leading-5 text-indigo-700">
                This fee applies to each billing month for this course.
              </p>
              <p className="mt-2 text-lg font-bold text-indigo-900">
                {formatLKR(Number(editing.monthly_fee_lkr) || 0)}
                <span className="ml-1 text-xs font-medium">/ month</span>
              </p>
            </div>

            <Field
              label="Cover image URL (optional)"
              htmlFor="courseCover"
              hint="Must be an https:// link to a public image"
            >
              <Input
                id="courseCover"
                value={editing.cover_url}
                onChange={(e) => setEditing({ ...editing, cover_url: e.target.value })}
                placeholder="https://…"
              />
            </Field>

            {editing.cover_url && /^https:\/\//.test(editing.cover_url.trim()) && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">
                  <ImageIcon size={14} />
                  Cover image preview
                </div>
                <img
                  src={editing.cover_url}
                  alt="Course cover preview"
                  className="max-h-44 w-full object-cover"
                />
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 transition-colors hover:bg-violet-50/50">
              <input
                type="checkbox"
                checked={editing.is_active}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 accent-violet-600"
              />
              <span className="flex-1">
                <span className="block font-semibold text-slate-800">Active</span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  Visible on the public website.
                </span>
              </span>
              <StatusBadge status={editing.is_active ? 'active' : 'removed'}>
                {editing.is_active ? 'active' : 'inactive'}
              </StatusBadge>
            </label>

            <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-amber-600" />
              <p className="text-xs leading-5 text-amber-800">
                Make sure the course details and monthly fee are correct before publishing.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={busy}>
                {editing.id ? 'Save changes' : 'Create course'}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
      <Dialog open={Boolean(deleting)} onClose={() => !deleteBusy && setDeleting(null)} title="Delete course">
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600">
              <Trash2 size={19} />
            </div>
            <div>
              <p className="font-semibold text-rose-900">Delete “{deleting?.title}”?</p>
              <p className="mt-1 text-sm leading-6 text-rose-800">
                This removes the course AND all of its data: lessons, live classes, assignments,
                question papers, tutes, enrollments and payment records for this course.
                Nothing can be recovered — prefer <strong>Deactivate</strong> if you only want to
                hide it from the public site.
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
              onClick={confirmDelete}
            >
              <span className="inline-flex items-center gap-2">
                <Trash2 size={15} />
                Delete permanently
              </span>
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
