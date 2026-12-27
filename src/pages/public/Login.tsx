
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  LogIn,
  Phone,
  LockKeyhole,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Sparkles,
} from 'lucide-react'
import { studentApi } from '../../lib/api/student'
import { usePageMeta } from '../../lib/seo'
import { Button, Field, Input } from '../../components/ui/Controls'
import { Alert } from '../../components/ui/Alert'

export function Login() {
  usePageMeta('Student Login | Learn with Manusha')

  const navigate = useNavigate()
  const location = useLocation() as {
    state?: { from?: { pathname?: string } }
  }

  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)

    try {
      await studentApi.loginWithPhone(phone, password)

      navigate(location.state?.from?.pathname ?? '/student', {
        replace: true,
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Login failed. Please try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-surface px-4 py-14 sm:px-6 sm:py-20">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-gradient-to-br from-violet-100/80 via-indigo-50/60 to-transparent" />
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-violet-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-indigo-200/30 blur-3xl" />

      <div className="relative mx-auto w-full max-w-5xl">

        {/* Main Login Card */}
        <div className="grid overflow-hidden rounded-[2rem] border border-violet-100/80 bg-white shadow-[0_24px_80px_rgba(76,29,149,0.10)] md:grid-cols-2">

          {/* Left Information Panel */}
          <div className="relative hidden min-h-[620px] overflow-hidden bg-gradient-to-br from-violet-700 via-violet-700 to-indigo-800 p-10 text-white md:flex md:flex-col md:justify-between lg:p-12">

            {/* Decorative Shapes */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[45px] border-white/[0.07]" />
            <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />
            <div className="pointer-events-none absolute right-12 top-1/2 h-32 w-32 rounded-full bg-violet-400/20 blur-2xl" />

            <div className="relative z-10">

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur">
                <GraduationCap size={34} />
              </div>

              <div className="mt-12 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-100">
                <Sparkles size={14} />
                Student Portal
              </div>

              <h2 className="mt-7 text-4xl font-black leading-[1.15] tracking-tight lg:text-5xl">
                Welcome
                <span className="mt-2 block text-violet-200">
                  Back!
                </span>
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-8 text-violet-100">
                Continue your learning journey with Learn with Manusha.
                Access your courses, recorded lessons, monthly payments
                and study materials from one place.
              </p>

              <div className="mt-10 space-y-4">

                <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    <BookOpen size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Your Learning Space</p>
                    <p className="mt-1 text-xs text-violet-200">
                      Lessons, papers and learning resources.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Secure Student Access</p>
                    <p className="mt-1 text-xs text-violet-200">
                      Your personal student account.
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

          {/* Right Login Form */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">

            {/* Mobile Brand Icon */}
            <div className="mb-8 flex justify-center md:hidden">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
                <GraduationCap size={32} />
              </div>
            </div>

            {/* Heading */}
            <div className="mb-9 text-center md:text-left">

              <div className="mx-auto mb-6 hidden h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200 md:mx-0 md:flex">
                <LogIn size={25} />
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-violet-700">
                <ShieldCheck size={14} />
                Student Account
              </div>

              <h1 className="mt-5 text-3xl font-black tracking-tight text-ink-900 sm:text-4xl">
                Student Login
              </h1>

              <p className="mt-3 text-sm leading-7 text-ink-500">
                Welcome back! Sign in using the phone number and password
                you used when registering.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6">
                <Alert kind="error">{error}</Alert>
              </div>
            )}

            {/* Login Form */}
            <form
              className="space-y-6"
              onSubmit={onSubmit}
              noValidate
            >

              <Field
                label="Phone number"
                htmlFor="phone"
                required
                hint="e.g. 0771234567 or +94771234567"
              >
                <div className="group relative">
                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 transition group-focus-within:text-violet-600"
                    aria-hidden="true"
                  />

                  <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-11"
                    placeholder="07X XXX XXXX"
                  />
                </div>
              </Field>

              <Field
                label="Password"
                htmlFor="password"
                required
              >
                <div className="group relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-violet-400 transition group-focus-within:text-violet-600"
                    aria-hidden="true"
                  />

                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-11"
                    placeholder="Enter your password"
                  />
                </div>
              </Field>

              <Button
                type="submit"
                size="lg"
                loading={busy}
                className="w-full !rounded-2xl !py-3.5 !font-bold shadow-lg shadow-violet-200/70 transition hover:shadow-xl hover:shadow-violet-200"
              >
                <span className="inline-flex items-center justify-center gap-2">
                  Sign in to your account
                  <ArrowRight size={18} />
                </span>
              </Button>

            </form>

            {/* Register Link */}
            <div className="mt-9 border-t border-violet-100 pt-7">

              <p className="text-center text-sm text-ink-500">
                New student?{' '}
                <Link
                  to="/register"
                  className="font-bold text-violet-700 transition hover:text-indigo-700 hover:underline"
                >
                  Create an account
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

        {/* Bottom Text */}
        <p className="mt-7 text-center text-xs text-ink-400">
          Learn with Manusha · Student Portal
        </p>

      </div>
    </main>
  )
}
