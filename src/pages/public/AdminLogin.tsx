import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap, ShieldCheck, LockKeyhole } from 'lucide-react'
import { studentApi } from '../../lib/api/student'
import { Button, Field, Input } from '../../components/ui/Controls'
import { Alert } from '../../components/ui/Alert'

export function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await studentApi.loginWithEmail(email.trim().toLowerCase(), password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-14 sm:py-20">
      <div className="relative overflow-hidden rounded-3xl border border-violet-100 bg-white p-7 shadow-[0_15px_45px_rgba(30,41,59,0.07)] sm:p-9">

        {/* Decorative Background */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-50/80 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-indigo-50/70 blur-2xl" />

        {/* Header */}
        <div className="relative mb-8 text-center">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 text-violet-700 shadow-sm">
            <GraduationCap size={30} aria-hidden="true" />
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-700">
            <ShieldCheck size={13} />
            Secure Admin Portal
          </span>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
            Teacher / Admin Login
          </h1>

          <div className="mx-auto mt-3 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />

          <p className="mt-4 text-sm leading-6 text-slate-500">
            For the teacher only. Students should use the Student Login.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="relative mb-5">
            <Alert kind="error">{error}</Alert>
          </div>
        )}

        {/* Login Form */}
        <form className="relative space-y-5" onSubmit={onSubmit} noValidate>
          <Field label="Email" htmlFor="adminEmail" required>
            <Input
              id="adminEmail"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your admin email"
            />
          </Field>

          <Field label="Password" htmlFor="adminPw" required>
            <Input
              id="adminPw"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </Field>

          <div className="pt-2">
            <Button
              type="submit"
              size="lg"
              loading={busy}
              className="h-12 w-full rounded-xl shadow-[0_5px_15px_rgba(109,40,217,0.2)] transition-all duration-200 hover:shadow-[0_8px_20px_rgba(109,40,217,0.28)]"
            >
              <LockKeyhole size={17} />
              Sign in to dashboard
            </Button>
          </div>
        </form>

      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        Commerce with Manusha Gamage
      </p>
    </div>
  )
}