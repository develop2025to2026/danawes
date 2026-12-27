
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  MessageCircle,
  Clock3,
  HelpCircle,
  ArrowRight,
  Send,
  User,
  Phone,
  MessageSquareText,
  Mail,
  MapPin,
  ShieldCheck,
  GraduationCap,
  CheckCircle2,
} from 'lucide-react'
import { publicApi } from '../../lib/api/public'
import { formatPhone, whatsappLink } from '../../lib/identity'
import { usePageMeta } from '../../lib/seo'
import {
  SITE_CONTACT_ADDRESS,
  SITE_CONTACT_EMAIL,
  SITE_CONTACT_PHONE,
} from '../../lib/site-config'
import type { AppSettings } from '../../lib/types'

function composeMessage(fullName: string, phone: string, message: string): string {
  const lines = [`Hello Sir, I am ${fullName}.`]
  if (phone.trim()) lines.push(`My phone number is ${phone.trim()}.`)
  lines.push('', message.trim())
  return lines.join('\n')
}

export function Contact() {
  usePageMeta(
    'Contact Us | Learn with Manusha',
    'WhatsApp, phone, email and address — the fastest way to reach the Learn with Manusha teacher.',
  )

  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    let alive = true

    publicApi
      .getSettings()
      .then((s) => {
        if (alive) setSettings(s)
      })
      .catch(() => {
        if (alive) setLoadError(true)
      })

    return () => {
      alive = false
    }
  }, [])

  const hasNumber = Boolean(settings?.whatsapp_number)

  function submitToWhatsApp(e: FormEvent) {
    e.preventDefault()
    setFormError(null)
    setSent(false)

    if (!fullName.trim()) {
      setFormError('Please enter your name.')
      return
    }

    if (!message.trim()) {
      setFormError('Please write your message.')
      return
    }

    if (message.trim().length > 1500) {
      setFormError('Message is too long — please keep it under 1500 characters.')
      return
    }

    if (!settings?.whatsapp_number) {
      setFormError('The WhatsApp contact is not published yet. Please try again later.')
      return
    }

    const link = whatsappLink(
      settings.whatsapp_number,
      composeMessage(fullName.trim(), phone, message),
    )

    window.open(link, '_blank', 'noopener,noreferrer')
    setSent(true)
    setMessage('')
  }

  return (
    <main className="overflow-hidden bg-surface">
      {/* Hero */}
      <section className="relative px-4 pb-16 pt-12 sm:px-6 lg:pb-24 lg:pt-20">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-violet-100 via-white to-indigo-100" />
        <div className="absolute -left-32 top-20 -z-10 h-80 w-80 rounded-full bg-violet-300/20 blur-3xl" />
        <div className="absolute -right-32 bottom-0 -z-10 h-80 w-80 rounded-full bg-indigo-300/20 blur-3xl" />

        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-violet-700 shadow-sm">
                <MessageCircle size={15} />
                Contact & Support
              </span>

              <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Let's talk about
                <span className="block bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  your learning journey.
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                පන්ති පිළිබඳ විස්තර, මාසික ගෙවීම්, පාඩම් සහ ශිෂ්‍ය ගිණුම
                සම්බන්ධ ඕනෑම ගැටලුවක් සඳහා අප සමඟ සම්බන්ධ වන්න.
                ඔබගේ ප්‍රශ්නවලට සහාය වීමට අපි සූදානම්.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#contact-form"
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  පණිවිඩයක් යවන්න
                  <ArrowRight size={17} />
                </a>

                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-white px-6 py-3.5 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
                >
                  <GraduationCap size={18} />
                  පන්ති බලන්න
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-600">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-violet-600" />
                  පහසු සම්බන්ධතාව
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck size={17} className="text-violet-600" />
                  විශ්වාසදායක සහාය
                </span>
              </div>
            </div>

            {/* Hero Card */}
            <div className="relative">
              <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-violet-300/40 to-indigo-300/40 blur-2xl" />

              <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white p-7 shadow-2xl shadow-violet-200/50 sm:p-9">
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
                    <MessageSquareText size={27} />
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                    Student Support
                  </span>
                </div>

                <h2 className="mt-7 text-2xl font-black text-slate-900 sm:text-3xl">
                  අපි ඔබට උදව් කරන්න සූදානම්!
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  ඔබට අවශ්‍ය තොරතුරු ලබාගැනීමට පහත සම්බන්ධතා ක්‍රම
                  භාවිතා කරන්න.
                </p>

                <div className="mt-7 space-y-4">
                  <div className="flex items-center gap-4 rounded-2xl bg-violet-50/80 p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
                      <MessageCircle size={21} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        WhatsApp Support
                      </p>
                      <p className="mt-1 font-bold text-slate-900">
                        {hasNumber
                          ? formatPhone('+' + (settings?.whatsapp_number ?? '').replace(/^\+/, ''))
                          : 'Contact number unavailable'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 rounded-2xl bg-indigo-50/80 p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-700 shadow-sm">
                      <Clock3 size={21} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Local Time
                      </p>
                      <p className="mt-1 font-bold text-slate-900">
                        Sri Lanka Time (GMT +5:30)
                      </p>
                    </div>
                  </div>
                </div>

                {hasNumber && settings && (
                  <a
                    href={whatsappLink(settings.whatsapp_number, 'Hello, I have a question about Learn with Manusha.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-emerald-200 transition hover:-translate-y-0.5 hover:shadow-xl"
                  >
                    <MessageCircle size={19} />
                    WhatsApp සමඟ සම්බන්ධ වන්න
                    <ArrowRight size={17} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Load Error */}
      {loadError && (
        <div className="mx-auto mt-8 max-w-5xl px-4 sm:px-6">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            Could not load the contact information. Please check the Supabase configuration.
          </div>
        </div>
      )}

      {/* Contact Cards */}
      {settings && !hasNumber && (
        <section className="px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-3xl rounded-3xl border border-dashed border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-10 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
              <MessageCircle size={30} />
            </div>
            <h2 className="mt-5 text-lg font-bold text-slate-900">
              Contact details not published yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              The WhatsApp contact will appear here as soon as the teacher adds it in the settings.
            </p>
          </div>
        </section>
      )}

      {hasNumber && settings && (
        <section className="px-4 py-14 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
                Contact Information
              </span>
              <h2 className="mt-3 text-3xl font-black text-slate-900 sm:text-4xl">
                සම්බන්ධ විය හැකි ක්‍රම
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
                ඔබට පහසුම ක්‍රමය තෝරාගෙන අප හා සම්බන්ධ වන්න.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <a
                href={whatsappLink(settings.whatsapp_number, 'Hello, I have a question about Learn with Manusha.')}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden rounded-[2rem] border border-violet-100 bg-white p-7 shadow-[0_8px_30px_rgba(109,40,217,0.06)] transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-[0_18px_45px_rgba(109,40,217,0.12)] sm:p-9"
              >
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-50 transition-transform duration-500 group-hover:scale-150" />
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <MessageCircle size={27} />
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold text-slate-900">
                    WhatsApp the teacher
                  </h3>
                  <p className="mt-2 text-lg font-bold text-violet-700">
                    {formatPhone('+' + settings.whatsapp_number.replace(/^\+/, ''))}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Payment receipts and quick questions
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-emerald-600">
                    Start a conversation
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </a>

              <div className="group relative overflow-hidden rounded-[2rem] border border-violet-100 bg-white p-7 shadow-[0_8px_30px_rgba(109,40,217,0.06)] transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-[0_18px_45px_rgba(109,40,217,0.12)] sm:p-9">
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-50 transition-transform duration-500 group-hover:scale-150" />
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                    <Clock3 size={27} />
                  </div>

                  <h3 className="mt-6 text-xl font-extrabold text-slate-900">
                    {settings.whatsapp_display || 'Other ways to reach us'}
                  </h3>

                  <ul className="mt-5 space-y-4 text-sm leading-6 text-slate-600">
                    <li className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <Phone size={16} />
                      </span>
                      {SITE_CONTACT_PHONE}
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <Mail size={16} />
                      </span>
                      <a
                        href={`mailto:${SITE_CONTACT_EMAIL}`}
                        className="break-all font-semibold text-violet-700 hover:underline"
                      >
                        {SITE_CONTACT_EMAIL}
                      </a>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <MapPin size={16} />
                      </span>
                      <span>{SITE_CONTACT_ADDRESS}</span>
                    </li>
                  </ul>

                  <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-violet-50 px-4 py-2 text-xs font-bold text-violet-700">
                    <Clock3 size={14} />
                    Sri Lanka Time
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Contact Form */}
      <section id="contact-form" className="scroll-mt-24 px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-violet-100 bg-white shadow-[0_15px_50px_rgba(109,40,217,0.09)]">
          <div className="grid md:grid-cols-[0.75fr_1.25fr]">
            <div className="relative overflow-hidden bg-gradient-to-br from-violet-700 via-violet-700 to-indigo-800 p-8 text-white sm:p-10">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-indigo-400/20 blur-2xl" />

              <div className="relative">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                  <MessageSquareText size={27} />
                </div>

                <span className="mt-8 block text-xs font-bold uppercase tracking-[0.2em] text-violet-200">
                  Get In Touch
                </span>

                <h2 className="mt-3 text-3xl font-black leading-tight">
                  Send us
                  <span className="block text-violet-200">a message.</span>
                </h2>

                <p className="mt-5 text-sm leading-7 text-violet-100">
                  ඔබගේ ගැටලුව හෝ ප්‍රශ්නය මෙහි සඳහන් කරන්න.
                  ඔබගේ පණිවිඩය WhatsApp හරහා යොමු කිරීමට
                  පහසුකම් සලසා ඇත.
                </p>

                <div className="mt-9 space-y-4 border-t border-white/15 pt-7">
                  <div className="flex items-center gap-3 text-sm text-violet-100">
                    <ShieldCheck size={18} />
                    ඔබගේ පණිවිඩය යැවීමට පෙර පරීක්ෂා කළ හැකිය.
                  </div>
                  <div className="flex items-center gap-3 text-sm text-violet-100">
                    <MessageCircle size={18} />
                    WhatsApp හරහා සෘජුවම සම්බන්ධ වන්න.
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={submitToWhatsApp} className="p-6 sm:p-10" noValidate>
              <div className="mb-8">
                <span className="text-xs font-bold uppercase tracking-widest text-violet-600">
                  Contact Form
                </span>
                <h3 className="mt-2 text-2xl font-black text-slate-900">
                  ඔබගේ පණිවිඩය යොමු කරන්න
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  අවශ්‍ය තොරතුරු ඇතුළත් කර Send බොත්තම ඔබන්න.
                </p>
              </div>

              {formError && (
                <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  <HelpCircle size={18} className="mt-0.5 shrink-0" />
                  {formError}
                </div>
              )}

              {sent && (
                <div className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                  WhatsApp opened — press send there so the teacher receives your message.
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                    <User size={15} className="text-violet-600" />
                    Your name <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Kasun Perera"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                    <Phone size={15} className="text-violet-600" />
                    Phone number <span className="font-normal text-slate-400">(optional)</span>
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 077 123 4567"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                  />
                </label>
              </div>

              <label className="mt-5 block">
                <span className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                  <MessageCircle size={15} className="text-violet-600" />
                  Your message <span className="text-rose-500">*</span>
                </span>
                <textarea
                  required
                  rows={5}
                  maxLength={1500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question about courses, payments or the portal…"
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3.5 text-sm leading-7 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
                <span className="mt-2 block text-right text-xs text-slate-400">
                  {message.length}/1500
                </span>
              </label>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={!hasNumber}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-200 transition hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  <Send size={17} />
                  Send via WhatsApp
                  <ArrowRight size={16} />
                </button>

                <p className="text-xs leading-5 text-slate-500">
                  {hasNumber
                    ? `Opens WhatsApp chat with ${formatPhone('+' + (settings?.whatsapp_number ?? '').replace(/^\+/, ''))}.`
                    : 'The teacher’s WhatsApp number is not published yet.'}
                </p>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 pb-20 pt-10 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-[2rem] border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-6 shadow-sm sm:p-10">
          <div className="mb-9 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
              <HelpCircle size={27} />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-violet-600">
                Need Help?
              </span>
              <h2 className="mt-1 text-2xl font-black text-slate-900 sm:text-3xl">
                Common questions
              </h2>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-violet-100 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-100/60">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <GraduationCap size={20} />
              </div>
              <h3 className="mt-4 font-extrabold text-slate-900">
                How do I join a course?
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                <Link
                  to="/register"
                  className="font-bold text-violet-700 underline decoration-violet-300 underline-offset-4 hover:text-indigo-700"
                >
                  Register
                </Link>
                , get approved, request enrollment, then pay the monthly fee.
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-100/60">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <Clock3 size={20} />
              </div>
              <h3 className="mt-4 font-extrabold text-slate-900">
                When must I pay each month?
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                The payment deadline is by the{' '}
                <span className="font-bold text-violet-700">
                  {settings?.payment_deadline_day ?? 7}th
                </span>{' '}
                of each month — always check the exact date in your student portal.
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-violet-100/60">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                <ShieldCheck size={20} />
              </div>
              <h3 className="mt-4 font-extrabold text-slate-900">
                I paid but my lessons did not unlock.
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                Make sure you marked the payment as sent in the portal — the teacher verifies receipts there.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
