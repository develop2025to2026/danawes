
import { useState, type FormEvent } from 'react'
import {
  Megaphone,
  Trash2,
  Plus,
  Pencil,
  Globe,
  BookOpen,
  CalendarDays,
  Eye,
  EyeOff,
  Bell,
  X,
  CheckCircle2,
  Send,
  AlertTriangle,
} from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import {
  Button, Field, Input, Select, Textarea, Dialog, Alert, EmptyState, StatusBadge,
} from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { formatColombo } from '../../lib/billing'
import type { Announcement, Course } from '../../lib/types'

interface AForm {
  id?: string
  course_id: string
  title: string
  body: string
  is_active: boolean
}

export function AdminAnnouncements() {
  const { data: courses } = useAsync(() => adminApi.listCourses(), [])
  const { data: announcements, loading, error, reload } = useAsync(() => adminApi.listAnnouncements(), [])
  const [editing, setEditing] = useState<AForm | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Announcement | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    setFormError(null)
    if (!editing.title.trim() || !editing.body.trim()) return setFormError('Title and body are required.')
    setBusy(true)
    try {
      await adminApi.saveAnnouncement({
        id: editing.id,
        course_id: editing.course_id || null,
        title: editing.title.trim(),
        body: editing.body.trim(),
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

  const activeCount = (announcements ?? []).filter((a) => a.is_active).length
  const hiddenCount = (announcements ?? []).filter((a) => !a.is_active).length

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <Bell size={14} />
              Communication Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Announcements
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Share important updates with all approved students or target a specific course.
              Manage published announcements from one place.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:items-end">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
              <Megaphone size={29} strokeWidth={1.5} />
            </div>

            <Button
              onClick={() => {
                setFormError(null)
                setEditing({ course_id: '', title: '', body: '', is_active: true })
              }}
            >
              <Plus size={17} />
              New announcement
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Megaphone size={21} />
            </div>
            <span className="text-xs font-semibold text-violet-600">Total announcements</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">
            {(announcements ?? []).length}
          </p>
          <p className="mt-1 text-sm text-slate-500">All created announcements</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Eye size={21} />
            </div>
            <span className="text-xs font-semibold text-emerald-600">Visible</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">{activeCount}</p>
          <p className="mt-1 text-sm text-slate-500">Currently active announcements</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <EyeOff size={21} />
            </div>
            <span className="text-xs font-semibold text-slate-500">Hidden</span>
          </div>
          <p className="mt-4 text-3xl font-bold tabular-nums text-slate-900">{hiddenCount}</p>
          <p className="mt-1 text-sm text-slate-500">Inactive announcements</p>
        </div>
      </div>

      {actionError && <Alert kind="error">{actionError}</Alert>}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">All announcements</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review, edit or remove announcements published in the portal.
          </p>
        </div>

        {announcements?.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <EmptyState
              title="No announcements yet"
              description="Posted announcements will appear here and in the student portal."
            />
          </div>
        ) : (
          <div className="grid gap-4">
            {announcements?.map((a: Announcement) => (
              <article
                key={a.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:border-violet-200 hover:shadow-md"
              >
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <Megaphone size={21} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="break-words text-base font-bold text-slate-900">
                            {a.title}
                          </h3>

                          <StatusBadge status={a.is_active ? 'active' : 'removed'}>
                            {a.is_active ? 'visible' : 'hidden'}
                          </StatusBadge>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-100 bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                            {a.courses?.title ? <BookOpen size={12} /> : <Globe size={12} />}
                            {a.courses?.title ?? 'All courses'}
                          </span>

                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                            <CalendarDays size={12} />
                            {formatColombo(a.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-2 sm:justify-end">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setFormError(null)
                          setEditing({
                            id: a.id,
                            course_id: a.course_id ?? '',
                            title: a.title,
                            body: a.body,
                            is_active: a.is_active,
                          })
                        }}
                      >
                        <Pencil size={13} />
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setDeleting(a)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </Button>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                    <p className="whitespace-pre-line break-words text-sm leading-7 text-slate-600">
                      {a.body}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit announcement' : 'New announcement'}
      >
        {editing && (
          <form onSubmit={save} className="space-y-5">
            <div className="flex items-center gap-3 rounded-xl border border-violet-100 bg-violet-50/70 p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                <Megaphone size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {editing.id ? 'Update announcement' : 'Create an announcement'}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Choose the audience and enter the announcement details.
                </p>
              </div>
            </div>

            {formError && <Alert kind="error">{formError}</Alert>}

            <Field label="Audience" htmlFor="annAudience">
              <Select
                id="annAudience"
                value={editing.course_id}
                onChange={(e) => setEditing({ ...editing, course_id: e.target.value })}
              >
                <option value="">All students (platform-wide)</option>
                {(courses ?? []).map((c: Course) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </Select>
            </Field>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
              <div className="flex items-start gap-2.5">
                {editing.course_id ? (
                  <BookOpen size={17} className="mt-0.5 shrink-0 text-indigo-600" />
                ) : (
                  <Globe size={17} className="mt-0.5 shrink-0 text-indigo-600" />
                )}
                <div>
                  <p className="text-xs font-semibold text-indigo-800">
                    {editing.course_id ? 'Course announcement' : 'Platform-wide announcement'}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-indigo-700">
                    {editing.course_id
                      ? 'This announcement is intended for students enrolled in the selected course.'
                      : 'This announcement is intended for all approved students.'}
                  </p>
                </div>
              </div>
            </div>

            <Field label="Announcement title" htmlFor="annTitle" required>
              <Input
                id="annTitle"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Enter announcement title"
              />
            </Field>

            <Field label="Announcement body" htmlFor="annBody" required>
              <Textarea
                id="annBody"
                required
                className="min-h-28"
                value={editing.body}
                onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                placeholder="Write your announcement..."
              />
            </Field>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-violet-200">
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Eye size={19} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-slate-800">Visible to students</span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    Allow students to see this announcement.
                  </span>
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
                {editing.id ? <CheckCircle2 size={16} /> : <Send size={16} />}
                {editing.id ? 'Save changes' : 'Publish'}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete announcement"
      >
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600 shadow-sm">
              <AlertTriangle size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-rose-800">Confirm deletion</p>
              <p className="mt-1 text-sm leading-6 text-rose-700">
                Delete <strong>{deleting?.title}</strong>? Students will no longer see it. This cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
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
                  .deleteAnnouncement(deleting.id)
                  .then(() => {
                    setDeleting(null)
                    reload()
                  })
                  .catch((e) => setActionError(errMessage(e)))
                  .finally(() => setDeleteBusy(false))
              }}
            >
              <Trash2 size={15} />
              Delete announcement
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
