import { useState, type FormEvent } from 'react'
import { FileText, Trash2 } from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import {
  Button, Field, Input, Select, Textarea, Dialog, Alert, EmptyState, StatusBadge,
} from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { assertDriveUrl } from '../../lib/validators'
import { colomboNow } from '../../lib/billing'
import type { QuestionPaper } from '../../lib/types'

interface PaperForm {
  id?: string
  course_id: string
  title: string
  description: string
  grade_label: string
  paper_year: string
  drive_url: string
  is_active: boolean
}

export function AdminPapers() {
  const { data: courses } = useAsync(() => adminApi.listCourses(), [])
  const { data: papers, loading, error, reload } = useAsync(() => adminApi.listQuestionPapers(), [])
  const [courseFilter, setCourseFilter] = useState('all')
  const [editing, setEditing] = useState<PaperForm | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<QuestionPaper | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    setFormError(null)
    if (!editing.course_id) return setFormError('Select a course.')
    if (!editing.title.trim()) return setFormError('Title is required.')
    const year = Number(editing.paper_year)
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return setFormError('Paper year must be between 2000 and 2100.')
    }
    if (!assertDriveUrl(editing.drive_url.trim())) {
      return setFormError('Paste a Google Drive link, e.g. https://drive.google.com/file/d/…')
    }
    setBusy(true)
    try {
      await adminApi.saveQuestionPaper({
        id: editing.id,
        course_id: editing.course_id,
        title: editing.title.trim(),
        description: editing.description.trim() || null,
        grade_label: editing.grade_label.trim() || null,
        paper_year: year,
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

  const visible = (papers ?? []).filter((p) => courseFilter === 'all' || p.course_id === courseFilter)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Question Papers</h1>
          <p className="mt-1 text-sm text-ink-500">
            Past papers shared as Google Drive links. Only paying students of that course can open them —
            no files are stored on our servers.
          </p>
        </div>
        <div className="flex gap-3">
          <Select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="w-52" aria-label="Filter papers by course">
            <option value="all">All courses</option>
            {(courses ?? []).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>
          <Button
            icon={<FileText size={15} />}
            disabled={(courses ?? []).length === 0}
            onClick={() =>
              setEditing({
                course_id: courses?.[0]?.id ?? '',
                title: '',
                description: '',
                grade_label: '',
                paper_year: String(colomboNow().year),
                drive_url: '',
                is_active: true,
              })
            }
          >
            New paper
          </Button>
        </div>
      </header>

      {actionError && <Alert kind="error">{actionError}</Alert>}
      {courses?.length === 0 && <Alert kind="info">Create a course first — papers belong to a course.</Alert>}

      {visible.length === 0 ? (
        <EmptyState title="No question papers yet" description="Papers added here appear for authorized students only." />
      ) : (
        <div className="table-container">
          <table className="tbl">
            <thead>
              <tr><th>Paper</th><th>Course</th><th>Grade</th><th>Year</th><th>Status</th><th className="text-right">Actions</th></tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id}>
                  <td className="max-w-sm">
                    <span className="block truncate font-medium">{p.title}</span>
                    <span className="block truncate text-xs text-ink-400">{p.drive_url}</span>
                  </td>
                  <td>{p.courses?.title}</td>
                  <td className="text-ink-500">{p.grade_label ?? '—'}</td>
                  <td>{p.paper_year}</td>
                  <td><StatusBadge status={p.is_active ? 'active' : 'removed'}>{p.is_active ? 'active' : 'inactive'}</StatusBadge></td>
                  <td className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          setEditing({
                            id: p.id,
                            course_id: p.course_id,
                            title: p.title,
                            description: p.description ?? '',
                            grade_label: p.grade_label ?? '',
                            paper_year: String(p.paper_year),
                            drive_url: p.drive_url,
                            is_active: p.is_active,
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
                            .saveQuestionPaper({ id: p.id, is_active: !p.is_active } as Partial<QuestionPaper> & { id?: string })
                            .then(reload)
                            .catch((e) => setActionError(errMessage(e)))
                        }
                      >
                        {p.is_active ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button size="sm" variant="danger" icon={<Trash2 size={14} />} onClick={() => setDeleting(p)}>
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

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.id ? 'Edit question paper' : 'New question paper'}>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            {formError && <Alert kind="error">{formError}</Alert>}
            <Field label="Course" htmlFor="paperCourse" required>
              <Select id="paperCourse" value={editing.course_id} onChange={(e) => setEditing({ ...editing, course_id: e.target.value })} required>
                {(courses ?? []).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </Select>
            </Field>
            <Field label="Paper title" htmlFor="paperTitle" required>
              <Input id="paperTitle" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </Field>
            <Field label="Description (optional)" htmlFor="paperDesc">
              <Textarea id="paperDesc" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Grade (optional)" htmlFor="paperGrade" hint='e.g. "O/L 2025". Leave empty to use the course grade.'>
                <Input id="paperGrade" value={editing.grade_label} onChange={(e) => setEditing({ ...editing, grade_label: e.target.value })} />
              </Field>
              <Field label="Paper year" htmlFor="paperYear" required>
                <Input
                  id="paperYear"
                  type="number"
                  min="2000"
                  max="2100"
                  required
                  value={editing.paper_year}
                  onChange={(e) => setEditing({ ...editing, paper_year: e.target.value })}
                />
              </Field>
            </div>
            <Field
              label="Google Drive link"
              htmlFor="paperUrl"
              required
              hint="https://drive.google.com/file/d/… — students open it in Drive and download the PDF there."
            >
              <Input id="paperUrl" required value={editing.drive_url} onChange={(e) => setEditing({ ...editing, drive_url: e.target.value })} placeholder="https://drive.google.com/file/d/…" />
            </Field>
            <label className="flex items-center gap-2 text-sm text-ink-700">
              <input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} className="h-4 w-4 rounded border-ink-300" />
              Active (visible to paid students of this course)
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>{editing.id ? 'Save changes' : 'Add paper'}</Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete question paper">
        <div className="space-y-4">
          <p className="text-sm text-ink-600">
            Delete <strong>{deleting?.title}</strong>? Students will no longer see this paper. This cannot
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
                  .deleteQuestionPaper(deleting.id)
                  .then(() => {
                    setDeleting(null)
                    reload()
                  })
                  .catch((e) => setActionError(errMessage(e)))
                  .finally(() => setDeleteBusy(false))
              }}
            >
              Delete paper
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
