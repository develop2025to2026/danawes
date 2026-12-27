
import { useState, type FormEvent } from 'react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import {
  Button, Field, Input, Select, Textarea, Dialog, Alert, EmptyState, StatusBadge,
} from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { assertUrl } from '../../lib/validators'
import { pickerPeriods, periodLabel, colomboNow } from '../../lib/billing'
import type { Lesson } from '../../lib/types'

interface LessonForm {
  id?: string
  course_id: string
  title: string
  description: string
  video_url: string
  billing_year: number
  billing_month: number
  is_active: boolean
  view_limit: number | null
}

export function AdminLessons() {
  const { data: courses } = useAsync(() => adminApi.listCourses(), [])
  const { data: lessons, loading, error, reload } = useAsync(() => adminApi.listLessons(), [])

  const [courseFilter, setCourseFilter] = useState('all')
  const [editing, setEditing] = useState<LessonForm | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Lesson | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing) return

    setFormError(null)

    if (!editing.course_id) {
      return setFormError('Select a course.')
    }

    if (!editing.title.trim()) {
      return setFormError('Title is required.')
    }

    if (!assertUrl(editing.video_url.trim())) {
      return setFormError(
        'Enter a valid https:// YouTube URL (watch, youtu.be, shorts or embed).',
      )
    }

    if (
      editing.view_limit !== null &&
      (!Number.isInteger(editing.view_limit) || editing.view_limit < 1)
    ) {
      return setFormError('View limit must be a whole number greater than 0.')
    }

    setBusy(true)

    try {
      await adminApi.saveLesson({
        id: editing.id,
        course_id: editing.course_id,
        title: editing.title.trim(),
        description: editing.description.trim() || null,
        video_url: editing.video_url.trim(),
        billing_year: editing.billing_year,
        billing_month: editing.billing_month,
        is_active: editing.is_active,
        view_limit: editing.view_limit,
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

  const visible = (lessons ?? []).filter(
    (l) => courseFilter === 'all' || l.course_id === courseFilter,
  )

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Recordings</h1>
          <p className="mt-1 text-sm text-ink-500">
            Recordings are gated by course + billing month automatically. Choose the course and the month
            students paid for; deactivated recordings become invisible to students immediately.
          </p>
        </div>

        <div className="flex gap-3">
          <Select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="w-52"
            aria-label="Filter recordings by course"
          >
            <option value="all">All courses</option>
            {(courses ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>

          <Button
            disabled={(courses ?? []).length === 0}
            onClick={() => {
              const p = colomboNow()

              setFormError(null)
              setEditing({
                course_id: courses?.[0]?.id ?? '',
                title: '',
                description: '',
                video_url: '',
                billing_year: p.year,
                billing_month: p.month,
                is_active: true,
                view_limit: null,
              })
            }}
          >
            New recording
          </Button>
        </div>
      </header>

      {actionError && <Alert kind="error">{actionError}</Alert>}

      {courses?.length === 0 && (
        <Alert kind="info">
          Create a course first — lessons belong to a course.
        </Alert>
      )}

      {visible.length === 0 ? (
        <EmptyState
          title="No lessons yet"
          description="Recorded lessons will be listed here once created."
        />
      ) : (
        <div className="table-container">
          <table className="tbl">
            <thead>
              <tr>
                <th>Lesson</th>
                <th>Course</th>
                <th>Billing month</th>
                <th>View limit</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {visible.map((l) => (
                <tr key={l.id}>
                  <td className="max-w-sm">
                    <span className="block truncate font-medium">
                      {l.title}
                    </span>
                    <span className="block truncate text-xs text-ink-400">
                      {l.video_url}
                    </span>
                  </td>

                  <td>{l.courses?.title}</td>

                  <td>
                    {periodLabel(l.billing_year, l.billing_month)}
                  </td>

                  <td>
                    {l.view_limit === null || l.view_limit === undefined ? (
                      <span className="text-sm font-medium text-ink-600">
                        Unlimited
                      </span>
                    ) : (
                      <span className="text-sm font-medium text-ink-700">
                        {l.view_limit} views
                      </span>
                    )}
                  </td>

                  <td>
                    <StatusBadge status={l.is_active ? 'active' : 'removed'}>
                      {l.is_active ? 'active' : 'inactive'}
                    </StatusBadge>
                  </td>

                  <td className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setFormError(null)
                          setEditing({
                            id: l.id,
                            course_id: l.course_id,
                            title: l.title,
                            description: l.description ?? '',
                            video_url: l.video_url,
                            billing_year: l.billing_year,
                            billing_month: l.billing_month,
                            is_active: l.is_active,
                            view_limit: l.view_limit ?? null,
                          })
                        }}
                      >
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        loading={busy}
                        onClick={() =>
                          void adminApi
                            .saveLesson({
                              id: l.id,
                              is_active: !l.is_active,
                            } as Partial<Lesson> & { id?: string })
                            .then(reload)
                            .catch((e) => setActionError(errMessage(e)))
                        }
                      >
                        {l.is_active ? 'Deactivate' : 'Activate'}
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setDeleting(l)}
                      >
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

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit lesson' : 'New lesson'}
      >
        {editing && (
          <form onSubmit={save} className="space-y-4">
            {formError && <Alert kind="error">{formError}</Alert>}

            <Field label="Course" htmlFor="lessonCourse" required>
              <Select
                id="lessonCourse"
                value={editing.course_id}
                onChange={(e) =>
                  setEditing({ ...editing, course_id: e.target.value })
                }
                required
              >
                {(courses ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Lesson title" htmlFor="lessonTitle" required>
              <Input
                id="lessonTitle"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
              />
            </Field>

            <Field label="Description (optional)" htmlFor="lessonDesc">
              <Textarea
                id="lessonDesc"
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </Field>

            <Field
              label="YouTube video URL"
              htmlFor="lessonUrl"
              required
              hint="Students watch it in a clean viewer inside the portal. Unlisted videos are embeddable but not fully private."
            >
              <Input
                id="lessonUrl"
                required
                value={editing.video_url}
                onChange={(e) =>
                  setEditing({ ...editing, video_url: e.target.value })
                }
                placeholder="https://www.youtube.com/watch?v=…"
              />
            </Field>

            {/* Recording View Limit */}
            <div className="rounded-xl border border-ink-200 p-4 space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-ink-800">
                  Recording View Limit
                </h3>
                <p className="mt-1 text-xs text-ink-500">
                  Choose how many times each student can start this recording.
                </p>
              </div>

              <Field label="View limit type" htmlFor="lessonViewLimitType">
                <Select
                  id="lessonViewLimitType"
                  value={editing.view_limit === null ? 'unlimited' : 'limited'}
                  onChange={(e) => {
                    setEditing({
                      ...editing,
                      view_limit:
                        e.target.value === 'unlimited'
                          ? null
                          : editing.view_limit ?? 5,
                    })
                  }}
                >
                  <option value="unlimited">Unlimited views</option>
                  <option value="limited">Limited views</option>
                </Select>
              </Field>

              {editing.view_limit !== null && (
                <Field
                  label="Maximum views per student"
                  htmlFor="lessonViewLimit"
                  hint="Each student gets this number of playback starts independently."
                >
                  <Input
                    id="lessonViewLimit"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={String(editing.view_limit)}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        view_limit:
                          e.target.value === '' ? 0 : Number(e.target.value),
                      })
                    }
                    placeholder="Example: 5"
                  />
                </Field>
              )}

              <p className="text-xs text-ink-500">
                {editing.view_limit === null
                  ? 'Students can start this recording without a view limit.'
                  : `Each student can start this recording ${editing.view_limit} time(s).`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Billing year" htmlFor="lessonYear" required>
                <Select
                  id="lessonYear"
                  value={String(editing.billing_year)}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      billing_year: Number(e.target.value),
                    })
                  }
                >
                  {pickerPeriods(12, 18, {
                    year: editing.billing_year,
                    month: editing.billing_month,
                  })
                    .map((p) => p.year)
                    .filter((y, i, a) => a.indexOf(y) === i)
                    .map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                </Select>
              </Field>

              <Field label="Billing month" htmlFor="lessonMonth" required>
                <Select
                  id="lessonMonth"
                  value={String(editing.billing_month)}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      billing_month: Number(e.target.value),
                    })
                  }
                >
                  {pickerPeriods(12, 18, {
                    year: editing.billing_year,
                    month: editing.billing_month,
                  })
                    .filter((p) => p.year === editing.billing_year)
                    .map((p) => (
                      <option key={p.month} value={p.month}>
                        {periodLabel(p.year, p.month).replace(
                          ` ${p.year}`,
                          '',
                        )}
                      </option>
                    ))}
                </Select>
              </Field>
            </div>

            <label className="flex items-center gap-2 text-sm text-ink-700">
              <input
                type="checkbox"
                checked={editing.is_active}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    is_active: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded border-ink-300"
              />
              Active (visible to paid students of that month)
            </label>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>

              <Button type="submit" loading={busy}>
                {editing.id ? 'Save changes' : 'Create lesson'}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete lesson"
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-600">
            Delete <strong>{deleting?.title}</strong>? Students in that billing
            month will no longer see this lesson. This cannot be undone.
          </p>

          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => setDeleting(null)}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              loading={deleteBusy}
              onClick={() => {
                if (!deleting) return

                setDeleteBusy(true)

                void adminApi
                  .deleteLesson(deleting.id)
                  .then(() => {
                    setDeleting(null)
                    reload()
                  })
                  .catch((e) => setActionError(errMessage(e)))
                  .finally(() => setDeleteBusy(false))
              }}
            >
              Delete lesson
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
