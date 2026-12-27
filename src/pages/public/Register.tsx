
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  UserRound,
  Phone,
  School,
  MapPin,
  CalendarDays,
  LockKeyhole,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  BookOpen,
} from 'lucide-react'
import { studentApi } from '../../lib/api/student'
import { normalizePhone } from '../../lib/identity'
import { SITE_REGISTRATION_YEARS } from '../../lib/site-config'
import { useAsync } from '../../lib/useAsync'
import { usePageMeta } from '../../lib/seo'
import { Button, Field, Input, Select, Textarea } from '../../components/ui/Controls'
import { Alert } from '../../components/ui/Alert'

interface Props {
  adminSetup?: boolean
}

export function Register({ adminSetup }: Props) {
  usePageMeta(
    'Student Registration | Learn with Manusha',
    'Create your Learn with Manusha student account — free registration, monthly payment on approval.'
  )

  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    school: '',
    address: '',
    gradeLabel: 'Grade 10',
    olYear: '',
    password: '',
    confirm: '',
  })

  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Registration years are controlled by admin settings.
  const { data: settings } = useAsync(() => studentApi.getSettings(), [])

  const yearOptions = (() => {
    const list = (settings?.registration_years ?? SITE_REGISTRATION_YEARS) as number[] | null

    const clean = (list ?? [])
      .filter((y) => Number.isFinite(y))
      .sort((a, b) => a - b)

    return clean.length > 0 ? clean : SITE_REGISTRATION_YEARS
  })()

  useEffect(() => {
    if (!form.olYear && yearOptions.length > 0) {
      setForm((f) => ({ ...f, olYear: String(yearOptions[0]) }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yearOptions.join(',')])

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)

    if (!form.fullName.trim()) return setError('Please enter your full name.')
    if (!normalizePhone(form.phone)) {
      return setError('Enter a valid Sri Lankan phone number, e.g. 0771234567 or +94771234567.')
    }
    if (!form.school.trim()) return setError('Please enter your school name.')
    if (!form.address.trim()) return setError('Please enter your address.')
    if (!form.olYear) return setError('Please choose your O/L sitting year.')
    if (form.password.length < 8) return setError('Password must be at least 8 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')

    setBusy(true)

    try {
      const { needsEmailConfirmation } = await studentApi.register({
        fullName: form.fullName,
        phone: form.phone,
        school: form.school,
        address: form.address,
        gradeLabel: form.gradeLabel,
        olSittingYear: Number(form.olYear),
        password: form.password,
      })

      if (needsEmailConfirmation) {
        setInfo(
          'Your account was created. Before the teacher can approve it, this portal requires that email confirmation is disabled in the Supabase dashboard (Authentication → Providers → Email → Disable confirmations in docs/SETUP.md). Please log in from the Student Login page.'
        )
      } else {
        navigate('/student', { replace: true })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-surface px-4 py-12 sm:px-6 sm:py-16">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-gradient-to-br from-violet-100/80 via-indigo-50/60 to-transparent" />
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-violet-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-indigo-200/30 blur-3xl" />

      <div className="relative mx-auto flex max-w-6xl justify-center">

        {/* Main Registration Card */}
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-violet-100/80 bg-white shadow-[0_24px_80px_rgba(76,29,149,0.10)] md:grid-cols-[0.85fr_1.15fr]">

          {/* Left Information Panel */}
          <div className="relative hidden min-h-full overflow-hidden bg-gradient-to-br from-violet-700 via-violet-700 to-indigo-800 p-10 text-white md:flex md:flex-col md:justify-between lg:p-12">

            {/* Decorative Shapes */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[45px] border-white/[0.07]" />
            <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />
            <div className="pointer-events-none absolute right-10 top-1/2 h-32 w-32 rounded-full bg-violet-400/20 blur-2xl" />

            <div className="relative z-10">

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur">
                <GraduationCap size={34} />
              </div>

              <div className="mt-12 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-100">
                <Sparkles size={14} />
                Join Our Learning Community
              </div>

              <h2 className="mt-7 text-4xl font-black leading-[1.15] tracking-tight lg:text-5xl">
                Start Your
                <span className="mt-2 block text-violet-200">
                  Learning Journey.
                </span>
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-8 text-violet-100">
                Create your student account and take the next step
                towards your O/L success with Learn with Manusha.
              </p>

              <div className="mt-10 space-y-5">

                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Easy Registration</p>
                    <p className="mt-1 text-xs text-violet-200">
                      Create your student account.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Learning Resources</p>
                    <p className="mt-1 text-xs text-violet-200">
                      Access your enrolled courses and lessons.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Teacher Approval</p>
                    <p className="mt-1 text-xs text-violet-200">
                      Your registration is reviewed by the teacher.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            <div className="relative z-10 mt-12 border-t border-white/15 pt-6">
              <p className="text-xs font-medium text-violet-200">
                LEARN WITH MANUSHA
              </p>
              <p className="mt-2 text-sm text-violet-100">
                Learn today. Build your tomorrow.
              </p>
            </div>
          </div>

          {/* Registration Form */}
          <div className="p-6 sm:p-9 lg:p-12">

            {/* Heading */}
            <div className="mb-8">

              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
                <UserRound size={26} />
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-violet-700">
                <Sparkles size={14} />
                Create Your Account
              </div>

              <h1 className="mt-5 text-3xl font-black tracking-tight text-ink-900 sm:text-4xl">
                Student Registration
              </h1>

              <p className="mt-3 text-sm leading-7 text-ink-500">
                {adminSetup
                  ? 'Step 1 of first-admin setup: create the account here, then promote it with SQL.'
                  : 'Register once — enrollment into courses is approved by the teacher afterwards.'}
              </p>
            </div>

            {/* Alerts */}
            {error && (
              <div className="mb-6">
                <Alert kind="error">{error}</Alert>
              </div>
            )}

            {info && (
              <div className="mb-6">
                <Alert kind="info">{info}</Alert>
              </div>
            )}

            {/* Form */}
            <form
              className="grid gap-x-5 gap-y-6 sm:grid-cols-2"
              onSubmit={onSubmit}
              noValidate
            >

              {/* Full Name */}
              <div className="sm:col-span-2">
                <Field label="Full name" htmlFor="fullName" required>
                  <div className="group relative">
                    <UserRound
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 transition group-focus-within:text-violet-600"
                    />
                    <Input
                      id="fullName"
                      autoComplete="name"
                      required
                      value={form.fullName}
                      onChange={(e) => update('fullName', e.target.value)}
                      className="pl-11"
                      placeholder="Enter your full name"
                    />
                  </div>
                </Field>
              </div>

              {/* Phone */}
              <Field
                label="Phone number"
                htmlFor="regPhone"
                required
                hint="Used to log in later"
              >
                <div className="group relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 transition group-focus-within:text-violet-600"
                  />
                  <Input
                    id="regPhone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    placeholder="07X XXX XXXX"
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    className="pl-11"
                  />
                </div>
              </Field>

              {/* School */}
              <Field label="School name" htmlFor="school" required>
                <div className="group relative">
                  <School
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 transition group-focus-within:text-violet-600"
                  />
                  <Input
                    id="school"
                    required
                    value={form.school}
                    onChange={(e) => update('school', e.target.value)}
                    className="pl-11"
                    placeholder="Enter your school name"
                  />
                </div>
              </Field>

              {/* Address */}
              <div className="sm:col-span-2">
                <Field label="Address" htmlFor="address" required>
                  <div className="group relative">
                    <MapPin
                      size={18}
                      className="absolute left-4 top-4 text-violet-400"
                    />
                    <Textarea
                      id="address"
                      required
                      value={form.address}
                      onChange={(e) => update('address', e.target.value)}
                      className="pl-11"
                      placeholder="Enter your home address"
                    />
                  </div>
                </Field>
              </div>

              {/* Grade */}
              <Field label="Current grade" htmlFor="gradeLabel" required>
                <div className="group relative">
                  <GraduationCap
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400"
                  />
                  <Select
                    id="gradeLabel"
                    value={form.gradeLabel}
                    onChange={(e) => update('gradeLabel', e.target.value)}
                    className="pl-11"
                  >
                    {['Grade 10', 'Grade 11'].map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </Select>
                </div>
              </Field>

              {/* O/L Year */}
              <Field label="O/L sitting year" htmlFor="olYear" required>
                <div className="group relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400"
                  />
                  <Select
                    id="olYear"
                    value={form.olYear}
                    onChange={(e) => update('olYear', e.target.value)}
                    className="pl-11"
                  >
                    {yearOptions.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </Select>
                </div>
              </Field>

              {/* Password */}
              <Field
                label="Password"
                htmlFor="regPw"
                required
                hint="Minimum 8 characters"
              >
                <div className="group relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 transition group-focus-within:text-violet-600"
                  />
                  <Input
                    id="regPw"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    className="pl-11"
                    placeholder="Create a password"
                  />
                </div>
              </Field>

              {/* Confirm Password */}
              <div className="sm:col-span-2">
                <Field
                  label="Confirm password"
                  htmlFor="confirmPw"
                  required
                >
                  <div className="group relative">
                    <LockKeyhole
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 transition group-focus-within:text-violet-600"
                    />
                    <Input
                      id="confirmPw"
                      type="password"
                      autoComplete="new-password"
                      required
                      value={form.confirm}
                      onChange={(e) => update('confirm', e.target.value)}
                      className="pl-11"
                      placeholder="Enter your password again"
                    />
                  </div>
                </Field>
              </div>

              {/* Submit */}
              <div className="pt-2 sm:col-span-2">
                <Button
                  type="submit"
                  size="lg"
                  loading={busy}
                  className="w-full !rounded-2xl !py-3.5 !font-bold shadow-lg shadow-violet-200/70 transition hover:shadow-xl hover:shadow-violet-200"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    Create my student account
                    <ArrowRight size={18} />
                  </span>
                </Button>
              </div>

            </form>

            {/* Login Link */}
            <div className="mt-9 border-t border-violet-100 pt-7">
              <p className="text-center text-sm text-ink-500">
                Already registered?{' '}
                <Link
                  to="/login"
                  className="font-bold text-violet-700 transition hover:text-indigo-700 hover:underline"
                >
                  Student Login
                </Link>
              </p>
            </div>

            {/* Security Footer */}
            <div className="mt-7 flex items-center justify-center gap-2 text-xs font-medium text-ink-400">
              <ShieldCheck size={15} className="text-violet-500" />
              Your student account is protected.
            </div>

          </div>
        </div>
      </div>
    </main>
  )
}