
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Landmark,
  MessageCircle,
  Phone,
  ReceiptText,
  ShieldCheck,
  Wallet,
  Copy,
  BookOpen,
} from 'lucide-react'

import { publicApi } from '../../lib/api/public'
import {
  SITE_PAYMENT_DEADLINE_DAY,
  SITE_WHATSAPP_NUMBER,
} from '../../lib/site-config'
import { BankAccountCard } from '../../components/BankAccountCard'
import { colomboNow, formatLKR, periodLabel } from '../../lib/billing'
import { whatsappLink } from '../../lib/identity'
import { usePageMeta } from '../../lib/seo'
import type { Course } from '../../lib/types'

const STEPS = [
  {
    icon: Landmark,
    title: 'බැංකුවට ගාස්තුව ගෙවන්න',
    description:
      'පහත සඳහන් බැංකු ගිණුමට අදාළ පන්තියේ නිවැරදි මාසික ගාස්තුව තැන්පත් කරන්න. ගෙවීමේ රිසිට්පත ආරක්ෂිතව තබාගන්න.',
  },
  {
    icon: MessageCircle,
    title: 'රිසිට්පත WhatsApp කරන්න',
    description:
      'ඔබගේ නම, දුරකථන අංකය, පන්තිය සහ ගෙවූ මාසය සඳහන් කරමින් ගෙවීමේ රිසිට්පත WhatsApp හරහා යොමු කරන්න.',
  },
  {
    icon: ShieldCheck,
    title: 'ගෙවීම තහවුරු කරගන්න',
    description:
      'ගුරුවරයා විසින් ගෙවීම තහවුරු කළ පසු අදාළ පන්තියට සහ මාසයට ප්‍රවේශය ලබාදෙනු ලැබේ.',
  },
]

export default function BankPage() {
  usePageMeta(
    'Bank Payment | Learn with Manusha',
    'පන්ති ගාස්තු බැංකුව හරහා ගෙවීම සහ ගෙවීම් තහවුරු කිරීම.',
  )

  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true

    publicApi
      .listCourses()
      .then((result) => {
        if (active) setCourses(result)
      })
      .catch(() => {
        if (active) setCourses([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const now = colomboNow()
  const currentPeriod = periodLabel(now.year, now.month)
  const whatsappNumber = SITE_WHATSAPP_NUMBER
  const whatsappUrl = whatsappLink(SITE_WHATSAPP_NUMBER)

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(whatsappNumber)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="overflow-hidden bg-surface">

      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-violet-50 via-white to-indigo-50">
        <div className="pointer-events-none absolute -left-32 top-10 -z-10 h-80 w-80 rounded-full bg-violet-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />

        <div className="container-page grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-violet-700 shadow-sm">
              <Wallet size={16} />
              Payment Information
            </span>

            <h1 className="mt-6 max-w-3xl text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              පන්ති ගාස්තු
              <span className="mt-2 block bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                පහසුවෙන් ගෙවන්න.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base">
              ඔබගේ මාසික පන්ති ගාස්තුව බැංකුව හරහා ගෙවා,
              ගෙවීමේ රිසිට්පත WhatsApp මඟින් යොමු කරන්න.
              ගෙවීම තහවුරු කළ පසු ඔබට ශිෂ්‍ය ගිණුම හරහා
              අදාළ පාඩම් නැරඹීමට අවස්ථාව ලැබේ.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#bank-accounts"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                බැංකු විස්තර බලන්න
                <ArrowRight size={17} />
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-6 py-3 text-sm font-bold text-violet-700 shadow-sm transition hover:border-violet-300 hover:bg-violet-50"
              >
                <MessageCircle size={18} />
                WhatsApp කරන්න
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-500">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={17} className="text-violet-600" />
                පහසු ගෙවීම් ක්‍රමයක්
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={17} className="text-violet-600" />
                තහවුරු කළ ගෙවීම්
              </span>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-violet-300/40 to-indigo-300/40 blur-2xl" />

            <div className="relative rounded-3xl border border-white bg-white p-7 shadow-[0_20px_60px_rgba(109,40,217,0.12)] sm:p-9">
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
                  <ReceiptText size={27} />
                </div>

                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  Payment Details
                </span>
              </div>

              <p className="mt-8 text-sm font-semibold text-slate-500">
                වත්මන් මාසික ගෙවීම් කාලය
              </p>

              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                {currentPeriod}
              </h2>

              <div className="my-7 h-px bg-slate-100" />

              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <CalendarDays size={21} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">
                    මාසික ගෙවීම් දිනය
                  </h3>
                  <p className="mt-1 text-sm leading-7 text-slate-500">
                    සෑම මාසයකම {SITE_PAYMENT_DEADLINE_DAY} වන දිනට පෙර
                    ගෙවීම් සිදු කරන්න.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <ShieldCheck size={21} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">
                    ගෙවීම් තහවුරු කිරීම
                  </h3>
                  <p className="mt-1 text-sm leading-7 text-slate-500">
                    රිසිට්පත පරීක්ෂා කිරීමෙන් පසු ඔබගේ පාඩම් ප්‍රවේශය
                    විවෘත කෙරේ.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Bank Details */}
      <section id="bank-accounts" className="scroll-mt-24">
        <div className="container-page py-16 sm:py-20">

          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-violet-700">
              <Landmark size={15} />
              Bank Details
            </span>

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              බැංකු ගිණුම් විස්තර
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              මාසික පන්ති ගාස්තුව ගෙවීම සඳහා පහත බැංකු ගිණුම් විස්තර
              භාවිතා කරන්න.
            </p>
          </div>

          <div className="mx-auto max-w-3xl">
            <BankAccountCard />
          </div>

        </div>
      </section>

      {/* Payment Steps */}
      <section className="bg-gradient-to-br from-violet-50 via-white to-indigo-50">
        <div className="container-page py-16 sm:py-20">

          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-violet-700">
              <CheckCircle2 size={15} />
              How It Works
            </span>

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              ගෙවීම් කරන ආකාරය
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              පහත සරල පියවර තුන අනුගමනය කර ඔබගේ මාසික ගෙවීම
              සම්පූර්ණ කරගන්න.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon

              return (
                <article
                  key={step.title}
                  className="group rounded-3xl border border-violet-100 bg-white p-7 shadow-[0_8px_30px_rgba(109,40,217,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(109,40,217,0.12)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700 transition group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white">
                      <Icon size={25} />
                    </div>

                    <span className="text-3xl font-black text-violet-100">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-7 text-lg font-extrabold leading-7 text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>
                </article>
              )
            })}
          </div>

        </div>
      </section>

      {/* Course Fees */}
      <section>
        <div className="container-page py-16 sm:py-20">

          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-violet-700">
              <GraduationCap size={15} />
              Course Fees
            </span>

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              මාසික පන්ති ගාස්තු
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              ඔබ සහභාගී වන පාඨමාලාවේ මාසික ගාස්තුව මෙතැනින්
              පරීක්ෂා කරගන්න.
            </p>
          </div>

          {loading ? (
            <div className="rounded-3xl border border-violet-100 bg-white py-14 text-center text-sm text-slate-500">
              පන්ති ගාස්තු ලබාගනිමින්...
            </div>
          ) : courses.length === 0 ? (
            <div className="rounded-3xl border border-violet-100 bg-white p-8 text-center shadow-sm">
              <BookOpen size={32} className="mx-auto text-violet-300" />
              <p className="mt-4 font-semibold text-slate-600">
                දැනට පන්ති ගාස්තු තොරතුරු ලබාගත නොහැක.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <article
                  key={course.id}
                  className="group rounded-3xl border border-violet-100 bg-white p-6 shadow-[0_8px_30px_rgba(109,40,217,0.06)] transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[0_16px_40px_rgba(109,40,217,0.12)]"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
                    <GraduationCap size={24} />
                  </div>

                  <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                    {course.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    {course.grade_label}
                  </p>

                  <div className="mt-6 border-t border-violet-50 pt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Monthly Fee
                    </p>

                    <p className="mt-2 text-2xl font-black text-violet-700">
                      {formatLKR(course.monthly_fee_lkr)}
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-400">
                      මාසයකට
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* WhatsApp Contact */}
      <section className="container-page pb-16 sm:pb-20">
        <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-violet-700 to-indigo-800 p-7 text-white shadow-2xl shadow-violet-200 sm:p-10 lg:p-12">

          <div className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="grid items-center gap-9 md:grid-cols-[1fr_auto]">

            <div>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                <MessageCircle size={25} />
              </span>

              <h2 className="mt-6 text-2xl font-black sm:text-3xl">
                ගෙවීමේ රිසිට්පත යොමු කරන්න
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-violet-100 sm:text-base">
                බැංකු ගෙවීමෙන් පසු ඔබගේ රිසිට්පත WhatsApp හරහා
                යොමු කර ගෙවීම තහවුරු කරගන්න.
              </p>

              <div className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-5 py-4">
                <Phone size={21} className="text-violet-200" />

                <div>
                  <p className="text-xs font-semibold text-violet-200">
                    WhatsApp දුරකථන අංකය
                  </p>
                  <p className="mt-1 text-xl font-black tracking-wide">
                    {whatsappNumber}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={copyNumber}
                  aria-label="Copy WhatsApp number"
                  className="ml-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 transition hover:bg-white/20"
                >
                  {copied ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <Copy size={18} />
                  )}
                </button>
              </div>

              {copied && (
                <p className="mt-2 text-xs font-semibold text-violet-100">
                  අංකය Copy කරගත්තා.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 md:min-w-64">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-white px-6 py-4 text-sm font-extrabold text-violet-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"
              >
                <MessageCircle size={19} />
                WhatsApp පණිවිඩයක් යවන්න
                <ArrowRight size={17} />
              </a>

              <button
                type="button"
                onClick={copyNumber}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <Copy size={17} />
                අංකය Copy කරගන්න
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* Student Portal */}
      <section className="container-page pb-16 sm:pb-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-7 sm:p-9 md:flex-row md:items-center">

          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-600">
              <GraduationCap size={15} />
              Student Portal
            </span>

            <h2 className="mt-3 text-xl font-black text-slate-900 sm:text-2xl">
              ඔබ දැනටමත් ගෙවීම් කර අවසන්ද?
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-7 text-slate-500">
              ඔබගේ ශිෂ්‍ය ගිණුමට පිවිස පාඩම් සහ ගෙවීම් තත්ත්වය
              පරීක්ෂා කරගන්න.
            </p>
          </div>

          <Link
            to="/student"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            Student Portal
            <ArrowRight size={18} />
          </Link>

        </div>
      </section>

    </main>
  )
}