
import {
  MessageCircle,
  Landmark,
  ClipboardList,
  ArrowUpRight,
  ShieldCheck,
  CalendarDays,
  CreditCard,
  Clock3,
  GraduationCap,
  Info,
} from 'lucide-react'
import { studentApi } from '../../lib/api/student'
import { useAsync } from '../../lib/useAsync'
import { whatsappLink } from '../../lib/identity'
import { LoadingState, ErrorState } from '../../components/ui/PageState'
import { useAuth } from '../../lib/auth'

export function StudentHelp() {
  const { profile } = useAuth()
  const { data: settings, loading, error, reload } = useAsync(() => studentApi.getSettings(), [])

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-violet-100 bg-white p-8 shadow-sm">
        <LoadingState />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-violet-100 bg-white p-8 shadow-sm">
        <ErrorState message={error} onRetry={reload} />
      </div>
    )
  }

  if (!settings) return null

  return (
    <div className="mx-auto max-w-3xl space-y-7">

      {/* Page Header */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-violet-600 to-indigo-700 p-6 text-white shadow-lg shadow-violet-200 sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-indigo-400/20 blur-2xl" />

        <div className="relative flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur">
            <MessageCircle size={32} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-violet-200">
              Student Support
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Help &amp; Contact
            </h1>
            <p className="mt-2 text-sm leading-6 text-violet-100">
              Get help from your teacher and understand your monthly payments.
            </p>
          </div>
        </div>

        <div className="relative mt-6 flex items-center gap-2 text-xs font-medium text-violet-100">
          <ShieldCheck size={15} />
          Student support and payment information
        </div>
      </header>

      {/* Contact Section */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Contact Your Teacher
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Reach out if you need help with payments or your lessons.
          </p>
        </div>

        {/* WhatsApp Card */}
        <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-[0_6px_25px_rgba(16,185,129,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50 px-5 py-4">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                <MessageCircle size={19} />
              </div>
              <span className="text-sm font-bold text-emerald-800">
                Direct Contact
              </span>
            </div>

            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700">
              WhatsApp
            </span>
          </div>

          <div className="p-5 sm:p-6">
            <h3 className="text-lg font-extrabold text-slate-900">
              WhatsApp the Teacher
            </h3>

            {settings.whatsapp_number ? (
              <>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                  Send your monthly payment receipts and ask any questions directly through WhatsApp.
                </p>

                <a
                  href={whatsappLink(settings.whatsapp_number, `Hello teacher, this is ${profile?.full_name ?? 'a student'} from Learn with Manusha.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-200 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg sm:w-auto"
                >
                  <MessageCircle size={18} />
                  Open WhatsApp
                  <ArrowUpRight size={16} />
                </a>
              </>
            ) : (
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-4">
                <Info size={19} className="mt-0.5 shrink-0 text-amber-600" />
                <p className="text-sm leading-6 text-amber-800">
                  The teacher has not published a WhatsApp number yet.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Payment Information */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Payment Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Check the bank transfer instructions before making a payment.
          </p>
        </div>

        {/* Bank Details Card */}
        <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_6px_25px_rgba(109,40,217,0.05)]">
          <div className="flex items-center gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50/70 px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
              <Landmark size={21} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Bank Transfer Details
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Instructions provided by your teacher
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <div className="whitespace-pre-line rounded-2xl border border-violet-100 bg-violet-50/50 p-4 text-sm leading-7 text-slate-700">
              {settings.bank_instructions}
            </div>

            <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-violet-600" />
              Please follow the teacher's bank transfer instructions carefully.
            </div>
          </div>
        </div>
      </section>

      {/* Monthly Billing Rules */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Monthly Payment Guide
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Important information about your course access and payments.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-[0_6px_25px_rgba(109,40,217,0.05)]">
          <div className="flex items-center gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50/70 px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
              <ClipboardList size={21} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Monthly Payment Reminders
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Please read before making your monthly payment.
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 px-5 sm:px-6">

            {/* Billing Period */}
            <div className="flex items-start gap-3 py-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <CalendarDays size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  Monthly Billing Period
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  The billing month runs month-to-month in Asia/Colombo time.
                </p>
              </div>
            </div>

            {/* Payment Deadline */}
            <div className="flex items-start gap-3 py-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Clock3 size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  Payment Deadline
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  The payment deadline is by the{' '}
                  <span className="font-bold text-violet-700">
                    {settings.payment_deadline_day}th
                  </span>{' '}
                  of each month.
                </p>
              </div>
            </div>

            {/* Course Access */}
            <div className="flex items-start gap-3 py-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                <CreditCard size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  Course Access
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  A payment unlocks only that course and that month.
                </p>
              </div>
            </div>

            {/* Receipt Verification */}
            <div className="flex items-start gap-3 py-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <ShieldCheck size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  Payment Verification
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Receipts must be sent on WhatsApp; the teacher verifies payments in this portal.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Bottom Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
        <GraduationCap size={21} className="mt-0.5 shrink-0 text-indigo-600" />
        <div>
          <p className="text-sm font-bold text-indigo-900">
            Need more assistance?
          </p>
          <p className="mt-1 text-sm leading-6 text-indigo-800">
            Contact your teacher through WhatsApp if you have questions about payments or your course access.
          </p>
        </div>
      </div>
    </div>
  )
}
