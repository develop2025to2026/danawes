
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  GraduationCap,
  BookOpen,
  Sparkles,
} from 'lucide-react'
import type { Course } from '../../lib/types'
import { formatLKR } from '../../lib/billing'

export function CourseCard({ course }: { course: Course }) {
  const fee = formatLKR(course.monthly_fee_lkr)

  return (
    <Link
      to={`/courses/${course.id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-violet-100/80 bg-white shadow-[0_8px_30px_rgba(76,29,149,0.045)] transition-all duration-300 hover:-translate-y-1.5 hover:border-violet-200 hover:shadow-[0_20px_45px_rgba(76,29,149,0.12)]"
    >
      {/* Course Cover */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-violet-100 via-violet-50 to-indigo-100 sm:h-52">

        {course.cover_url ? (
          <img
            src={course.cover_url}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="relative flex h-full items-center justify-center overflow-hidden">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[25px] border-white/30" />
            <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-indigo-200/30 blur-2xl" />

            <div className="relative flex h-24 w-24 items-center justify-center rounded-[2rem] border border-white/70 bg-white/80 text-violet-600 shadow-xl shadow-violet-200/40 backdrop-blur transition duration-500 group-hover:scale-110 group-hover:rotate-3">
              <GraduationCap size={48} strokeWidth={1.6} />
            </div>

            <div className="absolute bottom-4 right-5 text-violet-400/50">
              <Sparkles size={22} />
            </div>
          </div>
        )}

        {/* Cover Overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-violet-950/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Grade Badge */}
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/95 px-3.5 py-2 text-[11px] font-extrabold tracking-wide text-violet-700 shadow-lg shadow-violet-900/5 backdrop-blur">
          <GraduationCap size={14} />
          {course.grade_label}
        </span>

        {/* Subject Icon */}
        <div className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/70 bg-white/90 text-violet-700 shadow-lg backdrop-blur transition duration-300 group-hover:-translate-y-1 group-hover:bg-white">
          <BookOpen size={19} />
        </div>
      </div>

      {/* Course Information */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">

        {/* Course Title */}
        <div className="flex-1">
          <p className="text-[17px] font-extrabold leading-7 tracking-tight text-ink-900 transition-colors duration-300 group-hover:text-violet-700">
            {course.title}
          </p>

          {course.description && (
            <p className="mt-2.5 line-clamp-3 text-[13px] leading-6 text-ink-500">
              {course.description}
            </p>
          )}
        </div>

        {/* Price and Details */}
        <div className="mt-6 flex items-end justify-between gap-3 border-t border-violet-100 pt-5">

          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-ink-400">
              Monthly Fee
            </p>

            <p className="mt-1.5 text-lg font-black tracking-tight text-violet-700">
              {fee}
            </p>

            <p className="mt-0.5 text-[11px] font-medium text-ink-400">
              Per month
            </p>
          </div>

          <span className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-50 to-indigo-50 px-4 text-xs font-extrabold text-violet-700 transition-all duration-300 group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-violet-200">
            View Details
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  )
}
