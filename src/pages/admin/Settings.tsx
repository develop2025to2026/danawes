
import { useEffect, useState, type FormEvent } from 'react'
import {
  Settings,
  CalendarDays,
  Building2,
  MessageCircle,
  Save,
  ShieldCheck,
  Clock3,
  Info,
} from 'lucide-react'
import { useAsync, errMessage } from '../../lib/useAsync'
import { adminApi } from '../../lib/api/admin'
import { Button, Field, Input, Alert } from '../../components/ui'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { SITE_BANK_ACCOUNTS, SITE_CONTACT_PHONE, SITE_TEACHER_NAME, SITE_WHATSAPP_NUMBER } from '../../lib/site-config'
import type { AppSettings } from '../../lib/types'

export function AdminSettings() {
  const { data, loading, error, reload } = useAsync(() => adminApi.getSettings(), [])
  const [form, setForm] = useState({
    payment_deadline_day: 7,
    yearsText: '',
  })
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (data) {
      setForm({
        payment_deadline_day: data.payment_deadline_day,
        yearsText: (data.registration_years ?? []).map(String).join(', '),
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  async function save(e: FormEvent) {
    e.preventDefault()
    setSaved(false)
    setSaveError(null)

    if (form.payment_deadline_day < 1 || form.payment_deadline_day > 28) {
      setSaveError('The payment deadline day must be between 1 and 28.')
      return
    }

    // Registration years come ONLY from what you type here — the app
    // never generates or adds years on its own.
    const parsedYears: number[] = []
    if (form.yearsText.trim()) {
      for (const part of form.yearsText.split(',')) {
        const t = part.trim()
        if (!/^\d{4}$/.test(t) || Number(t) < 2020 || Number(t) > 2100) {
          setSaveError(`"${t}" is not a valid year. Use four digits between 2020 and 2100, comma separated.`)
          return
        }
        if (!parsedYears.includes(Number(t))) parsedYears.push(Number(t))
      }
      parsedYears.sort((a, b) => a - b)
    }

    setBusy(true)
    try {
      await adminApi.saveSettings({
        id: 1,
        payment_deadline_day: form.payment_deadline_day,
        registration_years: parsedYears,
      } as AppSettings)
      setSaved(true)
      reload()
    } catch (err) {
      setSaveError(errMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingState />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <div className="mx-auto w-full max-w-4xl space-y-7 pb-8">
      <header className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-white via-violet-50/70 to-indigo-50/70 p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
              <ShieldCheck size={14} />
              Administration
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Settings
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Manage billing rules, bank transfer instructions and the WhatsApp contact information displayed to students.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-600 shadow-sm">
            <Settings size={30} strokeWidth={1.6} />
          </div>
        </div>
      </header>

      {saved && <Alert kind="success">Settings saved.</Alert>}
      {saveError && <Alert kind="error">{saveError}</Alert>}

      <form
        onSubmit={save}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <CalendarDays size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Billing configuration</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Monthly payment deadline
              </p>
            </div>
          </div>

          <div className="mt-5">
            <Field
              label="Monthly payment deadline (day of month)"
              htmlFor="setDeadline"
              required
              hint="Students must pay by this day of each billing month. Billing time zone is fixed to Asia/Colombo."
            >
              <Input
                id="setDeadline"
                type="number"
                min="1"
                max="28"
                required
                value={String(form.payment_deadline_day)}
                onChange={(e) => setForm((f) => ({ ...f, payment_deadline_day: Number(e.target.value) }))}
                className="w-full sm:max-w-xs"
              />
            </Field>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-violet-50/70 p-3">
            <Clock3 size={16} className="mt-0.5 shrink-0 text-violet-600" />
            <p className="text-xs leading-5 text-violet-800">
              Payment deadline must be between day 1 and day 28. The billing time zone remains Asia/Colombo.
            </p>
          </div>
        </div>

        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <CalendarDays size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Registration years</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Only the years listed here appear on the registration form
              </p>
            </div>
          </div>

          <div className="mt-5">
            <Field
              label="O/L sitting years offered to new students"
              htmlFor="setYears"
              hint="Comma separated, e.g. 2026, 2027 — leave empty to keep the built-in default (current + next year)."
            >
              <Input
                id="setYears"
                value={form.yearsText}
                onChange={(e) => setForm((f) => ({ ...f, yearsText: e.target.value }))}
                placeholder="e.g. 2026, 2027"
                className="sm:max-w-xs"
              />
            </Field>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-sky-50 p-3">
              <Info size={16} className="mt-0.5 shrink-0 text-sky-600" />
              <p className="text-xs leading-5 text-sky-800">
                Years are added ONLY by you — the app never generates future years, and this stores a
                single list row, not records.
              </p>
            </div>
          </div>
        </div>

        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Building2 size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Bank information</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Managed in the frontend code — not editable here
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="rounded-xl border border-violet-100 bg-[#FAF9FF] p-4">
              <div className="flex items-center gap-2">
                <Info size={16} className="shrink-0 text-violet-600" />
                <p className="text-sm font-bold text-slate-800">
                  Bank accounts live in the code, not the database
                </p>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                Students always see the accounts below, even without a database connection.
                To change a bank account or the payment instructions, edit{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-violet-700">
                  src/lib/site-config.ts
                </code>{' '}
                and rebuild the app.
              </p>
            </div>

            <ul className="mt-4 space-y-3">
              {SITE_BANK_ACCOUNTS.map((a) => (
                <li key={a.accountNumber} className="rounded-xl bg-slate-50 p-4">
                  <p className="text-sm font-extrabold text-slate-900">
                    {a.bank}
                    <span className="font-medium text-slate-500"> — {a.branch} Branch</span>
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-500">
                    ගිණුම් හිමිකරු: <span className="text-slate-700">{a.accountName}</span>
                  </p>
                  <p className="mt-1 break-all text-base font-extrabold tracking-wide text-slate-900">
                    {a.accountNumber}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <MessageCircle size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">WhatsApp contact</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Managed in the frontend code — not editable here
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="rounded-xl border border-violet-100 bg-[#FAF9FF] p-4">
              <div className="flex items-center gap-2">
                <Info size={16} className="shrink-0 text-violet-600" />
                <p className="text-sm font-bold text-slate-800">
                  WhatsApp comes from the code, not the database
                </p>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                Students always see the contact below, even without a database connection.
                To change the number, edit{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-violet-700">
                  SITE_WHATSAPP_NUMBER
                </code>{' '}
                in <code className="rounded bg-white px-1.5 py-0.5 font-semibold text-violet-700">src/lib/site-config.ts</code>{' '}
                and rebuild the app.
              </p>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Teacher&apos;s WhatsApp (shown site-wide)
              </p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                {SITE_CONTACT_PHONE}
                <span className="ml-2 text-xs font-semibold text-slate-500">
                  (+{SITE_WHATSAPP_NUMBER})
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Label: <span className="font-semibold text-slate-700">{SITE_TEACHER_NAME}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={15} className="text-emerald-600" />
            Settings are saved to your application.
          </p>

          <Button type="submit" loading={busy} block>
            <Save size={16} />
            Save settings
          </Button>
        </div>
      </form>
    </div>
  )
}
