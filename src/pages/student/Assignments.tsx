
import { useMemo, useState, type FormEvent } from 'react'
import {
  CalendarClock,
  ClipboardList,
  FileUp,
  Eye,
  RefreshCcw,
  BookOpen,
  FileText,
  Upload,
  Clock3,
  Award,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { studentApi } from '../../lib/api/student'
import { useAsync, errMessage } from '../../lib/useAsync'
import { StatusBadge, Button, Field, Textarea, Dialog, Alert, EmptyState } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { formatColombo, parsePeriod } from '../../lib/billing'
import type { Assignment, Submission } from '../../lib/types'

const MAX_FILE_MB = 10

function fileOk(file: File): string | null {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  const isImage = file.type.startsWith('image/') || /\.(png|jpe?g)$/i.test(file.name)
  if (!isPdf && !isImage) return 'Only PDF, PNG or JPG files are accepted.'
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `File is too large (max ${MAX_FILE_MB} MB).`
  return null
}

export function StudentAssignments() {
  const { data, loading, error, reload } = useAsync<{
    assignments: Assignment[]
    submissions: Submission[]
  }>(async () => {
    const [assignments, submissions] = await Promise.all([
      studentApi.myAssignments(),
      studentApi.mySubmissions(),
    ])
    return { assignments, submissions }
  }, [])

  const [openFor, setOpenFor] = useState<Assignment | null>(null)
  const [viewing, setViewing] = useState<Submission | null>(null)
  const [note, setNote] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [replaceFile, setReplaceFile] = useState<File | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const byAssignment = useMemo(() => {
    const map = new Map<string, Submission[]>()
    for (const s of data?.submissions ?? []) {
      const list = map.get(s.assignment_id) ?? []
      list.push(s)
      map.set(s.assignment_id, list)
    }
    return map
  }, [data])

  function openSubmit(a: Assignment) {
    setOpenFor(a)
    setNote('')
    setSelectedFile(null)
    setFormError(null)
  }

  async function submitPaper(e: FormEvent) {
    e.preventDefault()
    if (!openFor) return
    setFormError(null)
    if (!selectedFile) {
      setFormError('Choose your answer file (PDF or image).')
      return
    }
    const problem = fileOk(selectedFile)
    if (problem) {
      setFormError(problem)
      return
    }
    setBusy(true)
    try {
      await studentApi.submitPaper({ assignmentId: openFor.id, file: selectedFile, note })
      setOpenFor(null)
      reload()
    } catch (err) {
      setFormError(errMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function replacePaper(e: FormEvent) {
    e.preventDefault()
    if (!viewing) return
    setFormError(null)
    if (replaceFile) {
      const problem = fileOk(replaceFile)
      if (problem) {
        setFormError(problem)
        return
      }
    }
    if (!replaceFile && note === (viewing.note ?? '')) {
      setFormError('Nothing changed — choose a new file or edit your note.')
      return
    }
    setBusy(true)
    try {
      await studentApi.resubmitPaper(viewing.id, replaceFile, note)
      setViewing(null)
      reload()
    } catch (err) {
      setFormError(errMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-violet-100 bg-white p-8 shadow-sm">
        <LoadingState label="Loading assignments…" />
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
            <ClipboardList size={32} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-200">
              Student Learning
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Assignments &amp; Papers
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-violet-100">
              Complete your assignments and submit your answers for teacher review.
            </p>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white">
            <FileText size={15} />
            PDF &amp; Images
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white">
            <ShieldCheck size={15} />
            Secure Submission
          </div>
        </div>
      </header>

      {/* Upload Information */}
      <div className="flex items-start gap-3 rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
        <FileUp size={20} className="mt-0.5 shrink-0 text-violet-600" />
        <div>
          <p className="text-sm font-bold text-slate-800">
            Submission Guidelines
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Upload your answers as a PDF or image (max {MAX_FILE_MB} MB). You may replace a submission while it has not been reviewed yet.
          </p>
        </div>
      </div>

      {/* Empty State */}
      {data?.assignments.length === 0 && (
        <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
          <EmptyState
            icon={<ClipboardList size={24} className="text-violet-500" aria-hidden="true" />}
            title="No assignments right now"
            description="Papers unlocked for your paid course months will appear here."
          />
        </div>
      )}

      {/* Assignment List */}
      <div className="space-y-4">
        {(data?.assignments ?? []).map((a) => {
          const subs = byAssignment.get(a.id) ?? []
          const latest = subs[0]
          const overdue = a.deadline ? new Date(a.deadline).getTime() < Date.now() : false
          const { year, month } = parsePeriod(a.billing_period)

          return (
            <article
              key={a.id}
              className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_6px_25px_rgba(109,40,217,0.05)] transition-all duration-200 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/60"
            >
              {/* Assignment Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50/70 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-violet-700 shadow-sm">
                    <ClipboardList size={13} />
                    Assignment
                  </span>

                  <span className="rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
                    {month}/{year}
                  </span>

                  <span className="rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
                    Max {Number(a.max_marks ?? 0)} marks
                  </span>
                </div>

                {latest && (
                  <StatusBadge status={latest.status} />
                )}
              </div>

              {/* Assignment Content */}
              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
                        <FileText size={22} />
                      </div>

                      <div className="min-w-0">
                        <h2 className="text-lg font-extrabold text-slate-900">
                          {a.title}
                        </h2>

                        <span className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                          <BookOpen size={13} />
                          {a.courses?.title}
                        </span>
                      </div>
                    </div>

                    {a.instructions && (
                      <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                        <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                          <MessageSquare size={14} className="text-violet-500" />
                          Instructions
                        </p>
                        <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
                          {a.instructions}
                        </p>
                      </div>
                    )}

                    {a.deadline && (
                      <div className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 ${
                        overdue
                          ? 'border-rose-200 bg-rose-50 text-rose-700'
                          : 'border-violet-100 bg-violet-50/60 text-slate-700'
                      }`}>
                        <CalendarClock size={18} className={overdue ? 'text-rose-600' : 'text-violet-600'} />
                        <div>
                          <p className="text-xs font-semibold">
                            {overdue ? 'Deadline passed' : 'Submission deadline'}
                          </p>
                          <p className="mt-0.5 text-sm font-bold">
                            {formatColombo(a.deadline)} (Asia/Colombo)
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Submission Feedback */}
                    {latest && (
                      <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                          Latest Submission
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={latest.status} />

                          {latest.status === 'reviewed' && (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700">
                              <Award size={15} />
                              Marks: {Number(latest.marks ?? 0)}
                            </span>
                          )}
                        </div>

                        {latest.status === 'reviewed' && latest.feedback && (
                          <p className="mt-3 text-sm leading-6 text-emerald-700">
                            {latest.feedback}
                          </p>
                        )}

                        {latest.status === 'rejected' && latest.feedback && (
                          <p className="mt-3 text-sm leading-6 text-rose-700">
                            <strong>Teacher note:</strong> {latest.feedback}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2 lg:w-48 lg:flex-col lg:items-stretch">
                    {latest && (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<Eye size={14} />}
                        onClick={() => {
                          setViewing(latest)
                          setNote(latest.note ?? '')
                        }}
                      >
                        My submission
                      </Button>
                    )}

                    {!latest && (
                      <Button
                        size="sm"
                        icon={<FileUp size={14} />}
                        onClick={() => openSubmit(a)}
                      >
                        Upload answer
                      </Button>
                    )}

                    {latest && latest.status === 'rejected' && (
                      <Button
                        size="sm"
                        icon={<RefreshCcw size={14} />}
                        onClick={() => openSubmit(a)}
                      >
                        Correct &amp; resubmit
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* Upload Dialog */}
      <Dialog
        open={Boolean(openFor)}
        onClose={() => setOpenFor(null)}
        title="Upload Your Paper"
      >
        <form onSubmit={submitPaper} className="space-y-5">

          {formError && (
            <Alert kind="error">
              {formError}
            </Alert>
          )}

          <div className="flex items-center gap-3 rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
              <FileText size={22} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-violet-600">
                Selected Assignment
              </p>
              <p className="mt-1 truncate font-bold text-slate-900">
                {openFor?.title}
              </p>
              {openFor?.deadline && (
                <p className="mt-1 text-xs text-slate-500">
                  Due {formatColombo(openFor.deadline)}
                </p>
              )}
            </div>
          </div>

          <Field label="Answer file (PDF, PNG or JPG)" htmlFor="submissionFile" required>
            <div className="rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/40 p-4 transition-colors hover:border-violet-400">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                  <Upload size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Choose your answer file
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    PDF, PNG or JPG · Maximum {MAX_FILE_MB} MB
                  </p>
                </div>
              </div>

              <input
                id="submissionFile"
                type="file"
                accept=".pdf,image/png,image/jpeg"
                required
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                className="w-full rounded-xl border border-violet-200 bg-white px-3 py-3 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-2 file:text-sm file:font-bold file:text-violet-700 hover:file:bg-violet-200"
              />

              {selectedFile && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-white p-3 text-xs font-semibold text-slate-600">
                  <CheckCircle2 size={16} className="text-emerald-600" />
                  <span className="min-w-0 flex-1 truncate">
                    {selectedFile.name}
                  </span>
                  <span className="shrink-0 text-slate-400">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>
              )}
            </div>
          </Field>

          <Field label="Note for the teacher (optional)" htmlFor="submissionNote">
            <Textarea
              id="submissionNote"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>

          <div className="flex flex-col-reverse gap-2 border-t border-violet-100 pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpenFor(null)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              loading={busy}
              icon={<FileUp size={15} />}
            >
              Submit paper
            </Button>
          </div>
        </form>
      </Dialog>

      {/* View / Replace Submission Dialog */}
      <Dialog
        open={Boolean(viewing) && !openFor}
        onClose={() => setViewing(null)}
        title="My Submission"
        wide
      >
        {viewing && (
          <form onSubmit={replacePaper} className="space-y-5">

            {formError && (
              <Alert kind="error">
                {formError}
              </Alert>
            )}

            {/* Submission Information */}
            <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={viewing.status} />

                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock3 size={14} />
                  Submitted {formatColombo(viewing.created_at)}
                </span>

                {viewing.reviewed_at && (
                  <span className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                    <Award size={14} />
                    Marks: {Number(viewing.marks ?? 0)}
                  </span>
                )}
              </div>
            </div>

            {/* Teacher Feedback */}
            {viewing.feedback && (
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
                  <MessageSquare size={14} />
                  Teacher Feedback
                </p>
                <p className="text-sm leading-6 text-slate-700">
                  {viewing.feedback}
                </p>
              </div>
            )}

            {viewing.status === 'pending' ? (
              <>
                {/* View Existing File */}
                <div className="rounded-2xl border border-violet-100 bg-white p-4">
                  <p className="mb-3 text-sm font-bold text-slate-800">
                    Your uploaded answer
                  </p>

                  <Button
                    type="button"
                    variant="secondary"
                    loading={downloading}
                    icon={<Eye size={15} />}
                    onClick={async () => {
                      setDownloading(true)
                      try {
                        const url = await studentApi.getMySubmissionFileUrl(viewing.storage_path)
                        window.open(url, '_blank', 'noopener,noreferrer')
                      } catch (err) {
                        setFormError(errMessage(err))
                      } finally {
                        setDownloading(false)
                      }
                    }}
                  >
                    View my file
                  </Button>
                </div>

                {/* Replace File */}
                <Field label="Replace file (optional)" htmlFor="replaceFile">
                  <div className="rounded-2xl border-2 border-dashed border-violet-200 bg-violet-50/40 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <RefreshCcw size={18} className="text-violet-600" />
                      <p className="text-sm font-semibold text-slate-700">
                        Upload a corrected answer
                      </p>
                    </div>

                    <input
                      id="replaceFile"
                      type="file"
                      accept=".pdf,image/png,image/jpeg"
                      onChange={(e) => setReplaceFile(e.target.files?.[0] ?? null)}
                      className="w-full rounded-xl border border-violet-200 bg-white px-3 py-3 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-2 file:text-sm file:font-bold file:text-violet-700 hover:file:bg-violet-200"
                    />

                    {replaceFile && (
                      <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <CheckCircle2 size={15} className="text-emerald-600" />
                        {replaceFile.name}
                      </p>
                    )}
                  </div>
                </Field>

                <Field label="Note to the teacher" htmlFor="replaceNote">
                  <Textarea
                    id="replaceNote"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </Field>

                <div className="flex flex-col-reverse gap-2 border-t border-violet-100 pt-4 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setViewing(null)}
                  >
                    Close
                  </Button>

                  <Button
                    type="submit"
                    loading={busy}
                    icon={<RefreshCcw size={15} />}
                  >
                    Save changes
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <AlertCircle size={19} className="mt-0.5 shrink-0 text-slate-500" />
                <p className="text-sm leading-6 text-slate-600">
                  This paper has already been reviewed and cannot be replaced.
                </p>
              </div>
            )}
          </form>
        )}
      </Dialog>
    </div>
  )
}
