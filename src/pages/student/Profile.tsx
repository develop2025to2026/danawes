
import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../../lib/auth'
import { studentApi } from '../../lib/api/student'
import { useAsync, errMessage } from '../../lib/useAsync'
import { Button, Field, Input, Select, Alert, StatusBadge } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { formatColombo } from '../../lib/billing'
import type { Student } from '../../lib/types'
import {
  UserRound,
  Phone,
  School,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Clock3,
  GraduationCap,
  Save,
  UserCog,
} from 'lucide-react'

export function StudentProfile() {
  const { profile } = useAuth()
  const { data: student, loading, error, reload } = useAsync(() => studentApi.getMyStudent(), [])
  const [form, setForm] = useState({ school: '', address: '', olYear: '' })
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (student && !form.school) {
      setForm({
        school: student.school,
        address: student.address,
        olYear: String(student.ol_sitting_year),
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student])

  async function save(e: FormEvent) {
    e.preventDefault()
    setSaved(false)
    setSaveError(null)
    setBusy(true)
    try {
      await studentApi.updateMyText(form.school, form.address, Number(form.olYear))
      setSaved(true)
      reload()
    } catch (err) {
      setSaveError(errMessage(err))
    } finally {
      setBusy(false)
    }
  }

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

  if (!student || !profile) return null

  const s = student as Student

  return (
    <div className="mx-auto max-w-4xl space-y-7">

      {/* Page Header */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-700 p-6 text-white shadow-lg shadow-violet-200 sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-indigo-400/20 blur-2xl" />

        <div className="relative flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur">
            <UserRound size={32} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-200">
              Student Account
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              My Profile
            </h1>
            <p className="mt-2 text-sm text-violet-100">
              Manage your personal and school information.
            </p>
          </div>
        </div>
      </header>

      {/* Personal Information */}
      <section className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_8px_30px_rgba(109,40,217,0.05)]">
        <div className="flex items-center gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50 px-5 py-5 sm:px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
            <UserCog size={22} />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900">
              Personal Information
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your registered account details
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <dl className="grid gap-5 sm:grid-cols-2">

            <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <UserRound size={15} className="text-violet-600" />
                Full name
              </dt>
              <dd className="mt-3 font-bold text-slate-900">
                {profile.full_name}
              </dd>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Phone size={15} className="text-violet-600" />
                Phone number
              </dt>
              <dd className="mt-3 font-bold text-slate-900">
                {s.phone}
              </dd>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <ShieldCheck size={15} className="text-violet-600" />
                Account status
              </dt>
              <dd className="mt-3">
                <StatusBadge status={s.status} />
              </dd>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <CalendarDays size={15} className="text-violet-600" />
                Registered on
              </dt>
              <dd className="mt-3 font-semibold text-slate-800">
                {formatColombo(s.created_at)}
              </dd>
            </div>

          </dl>

          {/* Pending Status */}
          {s.status === 'pending' && (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <Clock3 size={20} className="mt-0.5 shrink-0 text-amber-600" />
              <p className="text-sm leading-6 text-amber-800">
                Account approval is pending. You can still edit your school details below.
              </p>
            </div>
          )}

          {/* Rejected Status */}
          {s.review_note && s.status === 'rejected' && (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4">
              <p className="text-sm font-bold text-rose-800">
                Teacher note
              </p>
              <p className="mt-1 text-sm leading-6 text-rose-700">
                {s.review_note}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Update School Details */}
      <section className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_8px_30px_rgba(109,40,217,0.05)]">
        <div className="flex items-center gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50 px-5 py-5 sm:px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
            <GraduationCap size={23} />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900">
              Update School Details
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Keep your educational information up to date.
            </p>
          </div>
        </div>

        <form onSubmit={save} className="space-y-5 p-5 sm:p-7">

          {saved && (
            <Alert kind="success">
              Your details were updated.
            </Alert>
          )}

          {saveError && (
            <Alert kind="error">
              {saveError}
            </Alert>
          )}

          <Field label="School name" htmlFor="proSchool" required>
            <div className="relative">
              <School
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-violet-400"
              />
              <Input
                id="proSchool"
                required
                value={form.school}
                onChange={(e) => setForm((f) => ({ ...f, school: e.target.value }))}
                className="pl-10"
              />
            </div>
          </Field>

          <Field label="Address" htmlFor="proAddress" required>
            <div className="relative">
              <MapPin
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-violet-400"
              />
              <Input
                id="proAddress"
                required
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                className="pl-10"
              />
            </div>
          </Field>

          <Field label="O/L sitting year" htmlFor="proOlYear" required>
            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-violet-400"
              />
              <Select
                id="proOlYear"
                value={form.olYear}
                onChange={(e) => setForm((f) => ({ ...f, olYear: e.target.value }))}
                className="pl-10"
              >
                {[0, 1, 2, 3].map((offset) => {
                  const year = new Date().getFullYear() + offset
                  return <option key={year} value={year}>{year}</option>
                })}
              </Select>
            </div>
          </Field>

          {/* Information Note */}
          <div className="flex items-start gap-3 rounded-2xl border border-violet-100 bg-violet-50/60 p-4">
            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-violet-600" />
            <p className="text-xs leading-6 text-slate-600">
              Phone number, name and account status can only be changed by the teacher — contact them for corrections.
            </p>
          </div>

          {/* Save Button */}
          <div className="border-t border-violet-100 pt-5">
            <Button
              type="submit"
              loading={busy}
              className="w-full sm:w-auto"
            >
              <span className="inline-flex items-center justify-center gap-2">
                <Save size={17} />
                Save changes
              </span>
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}
