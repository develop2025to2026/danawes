
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Clock3,
  CheckCircle2,
} from 'lucide-react'
import type { Payment } from '../lib/types'

interface Props {
  courseId: string
  title: string
  teacherName: string
  gradeLabel: string
  fee: string | number
  /** Payment record (if any) for the CURRENT billing month. */
  payment?: Payment
}

/** Screenshot-style fee: "LKR 3000.00". */
function feeLabel(fee: string | number): string {
  const n = typeof fee === 'string' ? Number(fee) : (fee ?? 0)
  return `LKR ${Number.isFinite(n) ? n.toFixed(2) : '0.00'}`
}

export function PaidCourseCard({
  courseId,
  title,
  teacherName,
  gradeLabel,
  fee,
  payment,
}: Props) {
  const approved = payment?.status === 'approved'
  const pending = payment?.status === 'pending'

  return (
    <Link
      to={`/student/courses/${courseId}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-violet-100/80 bg-white p-5 shadow-[0_6px_24px_rgba(30,41,59,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[0_14px_32px_rgba(109,40,217,0.10)] sm:p-6"
    >
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-50/80 transition-transform duration-500 group-hover:scale-150" />

      <div className="relative flex h-full flex-col">
        {/* Teacher information */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <GraduationCap size={16} />
          </div>

          <p className="min-w-0 truncate text-xs font-semibold text-ink-500">
            {teacherName}
          </p>
        </div>

        {/* Course title */}
        <h3 className="mt-4 line-clamp-3 text-lg font-extrabold leading-snug tracking-tight text-ink-900 transition-colors group-hover:text-violet-700">
          {title}
        </h3>

        {/* Grade */}
        {gradeLabel && (
          <div className="mt-3 flex items-center gap-2">
            <span className="rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-[11px] font-bold text-violet-700">
              {gradeLabel}
            </span>
          </div>
        )}

        {/* Class type */}
        <div className="mt-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">
          <BookOpen size={13} className="text-violet-500" />
          Monthly Class
        </div>

        {/* Fee */}
        <div className="mt-5 border-t border-violet-100/80 pt-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-400">
            Monthly Fee
          </p>

          <p className="mt-1 text-xl font-extrabold tracking-tight text-ink-900">
            {feeLabel(fee)}
          </p>
        </div>

        {/* Payment status */}
        {pending && (
          <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-100 bg-amber-50 px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-amber-700">
            <Clock3 size={12} />
            PAYMENT PENDING
          </span>
        )}

        {approved && (
          <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-emerald-700">
            <CheckCircle2 size={12} />
            PAID THIS MONTH
          </span>
        )}

        {/* Action */}
        <div className="mt-auto pt-5">
          <span className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-sm font-extrabold text-white shadow-[0_5px_14px_rgba(109,40,217,0.18)] transition-all duration-300 group-hover:shadow-[0_8px_20px_rgba(109,40,217,0.28)]">
            View Course
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </div>
      </div>
    </Link>
  )
}
