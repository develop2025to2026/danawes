import { useState, type FormEvent } from 'react'
import { NotebookPen, Trash2 } from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import {
  Button, Field, Input, Select, Textarea, Dialog, Alert, EmptyState, StatusBadge,
} from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { assertDriveUrl } from '../../lib/validators'
import type { Tute } from '../../lib/types'

interface TuteForm {
  id?: string
  course_id: string
  title: string
  description: string
  grade_label: string
  topic_no: string
  drive_url: string
  is_active: boolean
}

export function AdminTutes() {
  const { data: courses } = useAsync(() => adminApi.listCourses(), [])
  const { data: tutes, loading, error, reload } = useAsync(() => adminApi.listTutes(), [])
  const [courseFilter, setCourseFilter] = useState('all')
  const [editing, setEditing] = useState<TuteForm | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Tute | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    setFormError(null)
    if (!editing.course_id) return setFormError('Select a course.')
    if (!editing.title.trim()) return setFormError('Title is required.')
    if (!editing.topic_no.trim()) return setFormError('Lesson/topic number is required (e.g. 1, 2a, Unit 3).')
    if (!assertDriveUrl(editing.drive_url.trim())) {
      return setFormError('Paste a Google Drive link, e.g. https://drive.google.com/file/d/…')
    }
    setBusy(true)
    try {
      await adminApi.saveTute({
        id: editing.id,
        course_id: editing.course_id,
        title: editing.title.trim(),
        description: editing.description.trim() || null,
        grade_label: editing.grade_label.trim() || null,
        topic_no: editing.topic_no.trim(),
        drive_url: editing.drive_url.trim(),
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

  const visible = (tutes ?? []).filter((t) => courseFilter === 'all' || t.course_id === courseFilter)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Tutes</h1>
          <p className="mt-1 text-sm text-ink-500">
            Tute sheets by course and lesson/topic, shared as Google Drive links. Only enrolled, paying
            students of the course can open them.
          </p>
        </div>
        <div className="flex gap-3">
          <Select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="w-52" aria-label="Filter tutes by course">
            <option value="all">All courses</option>
            {(courses ?? []).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>
          <Button
            icon={<NotebookPen size={15} />}
            disabled={(courses ?? []).length === 0}
            onClick={() =>
              setEditing({
                course_id: courses?.[0]?.id ?? '',
                title: '',
                description: '',
                grade_label: '',
                topic_no: '',
                drive_url: '',
                is_active: true,
              })
            }
          >
            New tute
          </Button>
        </div>
      </header>

      {actionError && <Alert kind="error">{actionError}</Alert>}
      {courses?.length === 0 && <Alert kind="info">Create a course first — tutes belong to a course.</Alert>}

      {visible.length === 0 ? (
        <EmptyState title="No tutes yet" description="Tutes added here appear for authorized students only." />
      ) : (
        <div className="table-container">
          <table className="tbl">
            <thead>
              <tr><th>Tute</th><th>Course</th><th>Topic</th><th>Status</th><th className="text-right">Actions</th></tr>
            </thead>
            <tbody>
              {visible.map((t) => (
                <tr key={t.id}>
                  <td className="max-w-sm">
                    <span className="block truncate font-medium">{t.title}</span>
                    <span className="block truncate text-xs text-ink-400">{t.drive_url}</span>
                  </td>
                  <td>{t.courses?.title}</td>
                  <td>{t.topic_no}</td>
                  <td><StatusBadge status={t.is_active ? 'active' : 'removed'}>{t.is_active ? 'active' : 'inactive'}</StatusBadge></td>
                  <td className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setEditing({
                            id: t.id,
                            course_id: t.course_id,
                            title: t.title,
                            description: t.description ?? '',
                            grade_label: t.grade_label ?? '',
                            topic_no: t.topic_no,
                            drive_url: t.drive_url,
                            is_active: t.is_active,
                          })
                        }
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        loading={busy}
                        onClick={() =>
                          void adminApi
                            .saveTute({ id: t.id, is_active: !t.is_active } as Partial<Tute> & { id?: string })
                            .then(reload)
                            .catch((e) => setActionError(errMessage(e)))
                        }
                      >
                        {t.is_active ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button size="sm" variant="danger" icon={<Trash2 size={14} />} onClick={() => setDeleting(t)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit tute' : 'New tute'}>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            {formError && <Alert kind="error">{formError}</Alert>}
            <Field label="Course" htmlFor="tuteCourse" required>
              <Select id="tuteCourse" value={editing.course_id} onChange={(e) => setEditing({ ...editing, course_id: e.target.value })} required>
                {(courses ?? []).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </Select>
            </Field>
            <Field label="Tute title" htmlFor="tuteTitle" required>
              <Input id="tuteTitle" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </Field>
            <Field label="Description (optional)" htmlFor="tuteDesc">
              <Textarea id="tuteDesc" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Grade (optional)" htmlFor="tuteGrade" hint='e.g. "O/L 2025". Leave empty to use the course grade.'>
                <Input id="tuteGrade" value={editing.grade_label} onChange={(e) => setEditing({ ...editing, grade_label: e.target.value })} />
              </Field>
              <Field label="Lesson / topic number" htmlFor="tuteTopic" required hint="e.g. 1, 2a, Unit 3">
                <Input id="tuteTopic" required value={editing.topic_no} onChange={(e) => setEditing({ ...editing, topic_no: e.target.value })} />
              </Field>
            </div>
            <Field
              label="Google Drive link"
              htmlFor="tuteUrl"
              required
              hint="https://drive.google.com/file/d/… — students open it in Drive and download the PDF there."
            >
              <Input id="tuteUrl" required value={editing.drive_url} onChange={(e) => setEditing({ ...editing, drive_url: e.target.value })} placeholder="https://drive.google.com/file/d/…" />
            </Field>
            <label className="flex items-center gap-2 text-sm text-ink-700">
              <input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} className="h-4 w-4 rounded border-ink-300" />
              Active (visible to paid students of this course)
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>{editing.id ? 'Save changes' : 'Add tute'}</Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete tute">
        <div className="space-y-4">
          <p className="text-sm text-ink-600">
            Delete <strong>{deleting?.title}</strong>? Students will no longer see this tute. This cannot
            be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button
              variant="danger"
              loading={deleteBusy}
              onClick={() => {
                if (!deleting) return
                setDeleteBusy(true)
                void adminApi
                  .deleteTute(deleting.id)
                  .then(() => {
                    setDeleting(null)
                    reload()
                  })
                  .catch((e) => setActionError(errMessage(e)))
                  .finally(() => setDeleteBusy(false))
              }}
            >
              Delete tute
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
