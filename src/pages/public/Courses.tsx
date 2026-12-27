
import { Link, useParams } from 'react-router-dom'
import {
  BookOpen,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Clock,
  Wallet,
  Users,
  PlayCircle,
} from 'lucide-react'
import { useAsync } from '../../lib/useAsync'
import { publicApi } from '../../lib/api/public'
import { usePageMeta } from '../../lib/seo'
import { CourseCard } from '../../components/public/CourseCard'
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/PageState'

export function Courses() {
  usePageMeta(
    'Courses & Monthly Fees | Learn with Manusha',
    'Monthly Commerce O/L classes by Learn with Manusha — fees, grades and what is included in every month.',
  )

  const { data: courses, loading, error, reload } = useAsync(
    () => publicApi.listCourses(),
    [],
  )

  if (loading) {
    return (
      <div className="container-page py-20">
        <LoadingState label="පාඨමාලා ලබාගනිමින් පවතී..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="container-page py-20">
        <ErrorState message={error} onRetry={reload} />
      </div>
    )
  }

  return (
    <div className="overflow-hidden bg-white">

      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-violet-50 via-white to-indigo-50">
        <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-violet-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-indigo-200/30 blur-3xl" />

        <div className="container-page relative py-20 sm:py-28">
          <div className="mx-auto max-w-4xl text-center">

            <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-xs font-bold text-violet-700 shadow-sm backdrop-blur">
              <Sparkles size={15} />
              COMMERCE WITH MANUSHA GAMAGE
            </div>

            <h1 className="mt-7 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-6xl">
              Your O/L Success
              <span className="mt-2 block bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Starts Here.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base">
              සාමාන්‍ය පෙළ වාණිජ්‍ය විෂයය නිවැරදිව ඉගෙනගෙන,
              විභාගයට විශ්වාසයෙන් මුහුණ දෙන්න අපගේ පාඨමාලා සමඟ අදම එකතු වෙන්න.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href="#available-courses"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-7 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                Explore Courses
                <ArrowRight size={17} />
              </a>

              <Link
                to="/register"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-7 text-sm font-bold text-violet-700 transition hover:border-violet-300 hover:bg-violet-50"
              >
                <GraduationCap size={17} />
                Register Now
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-violet-600" />
                Student Learning Portal
              </span>
              <span className="inline-flex items-center gap-2">
                <PlayCircle size={16} className="text-violet-600" />
                Recorded Lessons
              </span>
              <span className="inline-flex items-center gap-2">
                <BookOpen size={16} className="text-violet-600" />
                Learning Resources
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* AVAILABLE COURSES */}
      <section id="available-courses" className="container-page py-16 sm:py-24">

        <div className="flex flex-col gap-5 border-b border-violet-100 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-violet-600">
              <span className="h-1.5 w-7 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600" />
              Find Your Class
            </span>

            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              Available Courses
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
              ඔබට ගැළපෙන පාඨමාලාව තෝරාගෙන ඔබේ ඉගෙනුම් ගමන අදම ආරම්භ කරන්න.
            </p>
          </div>

          {courses && courses.length > 0 && (
            <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
              <BookOpen size={18} className="text-violet-600" />
              <span className="text-sm font-extrabold text-violet-800">
                {courses.length} {courses.length === 1 ? 'Course' : 'Courses'}
              </span>
            </div>
          )}
        </div>

        {courses && courses.length > 0 ? (
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-[2rem] border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-indigo-50 px-6 py-14 text-center sm:px-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
              <GraduationCap size={32} />
            </div>

            <EmptyState
              title="පාඨමාලා තවමත් ප්‍රකාශයට පත් කර නැත"
              description="ගුරුවරයා විසින් පාඨමාලා ප්‍රකාශයට පත් කළ පසු මෙහි දර්ශනය වේ. කරුණාකර නැවත පරීක්ෂා කරන්න."
            />
          </div>
        )}
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-violet-100 bg-gradient-to-br from-violet-50/80 via-white to-indigo-50/80">
        <div className="container-page py-16 sm:py-20">

          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-violet-600">
              Simple Process
            </span>

            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              Start Learning in 3 Steps
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500">
              පන්ති සඳහා සම්බන්ධ වීම පහසුයි. පහත පියවර අනුගමනය කරන්න.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">

            {[
              {
                number: '01',
                icon: Users,
                title: 'Create Your Account',
                description: 'නොමිලේ ශිෂ්‍ය ගිණුමක් සාදා ලියාපදිංචි වන්න.',
              },
              {
                number: '02',
                icon: CheckCircle2,
                title: 'Get Approved',
                description: 'ගුරුවරයා විසින් ඔබගේ ගිණුම පරීක්ෂා කර අනුමත කරනු ලැබේ.',
              },
              {
                number: '03',
                icon: GraduationCap,
                title: 'Start Learning',
                description: 'පාඨමාලාවට සම්බන්ධ වී ගෙවීම් සම්පූර්ණ කර ඉගෙනීම ආරම්භ කරන්න.',
              },
            ].map((step) => {
              const Icon = step.icon

              return (
                <div
                  key={step.number}
                  className="rounded-3xl border border-violet-100 bg-white p-7 shadow-[0_8px_30px_rgba(109,40,217,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(109,40,217,0.09)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-200">
                      <Icon size={22} />
                    </div>

                    <span className="text-3xl font-black text-violet-100">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-7 text-lg font-extrabold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-16 sm:py-20">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-700 via-violet-700 to-indigo-800 px-7 py-12 text-center shadow-[0_20px_60px_rgba(91,33,182,0.20)] sm:px-14 sm:py-16">

          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full border-[40px] border-white/5" />

          <div className="relative">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur">
              <GraduationCap size={29} />
            </div>

            <h2 className="mt-6 text-2xl font-black text-white sm:text-4xl">
              Ready to Begin Your Journey?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-violet-100">
              ඔබේ O/L වාණිජ්‍ය ප්‍රතිඵලය ඉහළ නංවා ගැනීමට අදම අප සමඟ එකතු වන්න.
            </p>

            <Link
              to="/register"
              className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-7 text-sm font-extrabold text-violet-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"
            >
              Join as a Student
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export function CourseDetail() {
  usePageMeta('Course Details | Learn with Manusha')

  const { id } = useParams<{ id: string }>()

  const { data: course, loading, error, reload } = useAsync(
    () => publicApi.getCourse(id as string),
    [id],
  )

  return (
    <div className="min-h-screen bg-white">

      <div className="container-page py-8 sm:py-12">

        {/* BACK BUTTON */}
        <Link
          to="/courses"
          className="group inline-flex items-center gap-2 rounded-xl border border-violet-100 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:border-violet-300 hover:bg-violet-50"
        >
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
          Back to Courses
        </Link>

        {/* LOADING */}
        {loading && (
          <div className="mt-8 rounded-3xl border border-violet-100 bg-white p-8">
            <LoadingState />
          </div>
        )}

        {/* ERROR */}
        {error && (
          error === 'NOT_FOUND' ? (
            <div className="mt-8 rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-8 sm:p-12">
              <EmptyState
                title="පාඨමාලාව සොයාගත නොහැක"
                description="මෙම පාඨමාලාව දැනට ලබාගත නොහැකි විය හැකිය."
                action={
                  <Link
                    to="/courses"
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-bold text-white"
                  >
                    View All Courses
                    <ArrowRight size={16} />
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
              <ErrorState message={error} onRetry={reload} />
            </div>
          )
        )}

        {/* COURSE CONTENT */}
        {course && (
          <article className="mt-8 overflow-hidden rounded-[2rem] border border-violet-100 bg-white shadow-[0_15px_55px_rgba(109,40,217,0.08)]">

            {/* COURSE HERO */}
            <div className="relative isolate flex min-h-[260px] items-center overflow-hidden bg-gradient-to-br from-violet-700 via-violet-700 to-indigo-800 sm:min-h-[340px]">

              {course.cover_url && (
                <img
                  src={course.cover_url}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover opacity-30"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-r from-violet-950/60 to-indigo-900/30" />

              <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[40px] border-white/5" />

              <div className="relative w-full px-7 py-12 sm:px-12 sm:py-16">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur">
                  <GraduationCap size={15} />
                  {course.grade_label}
                </div>

                <h1 className="mt-6 max-w-3xl text-3xl font-black leading-tight text-white sm:text-5xl">
                  {course.title}
                </h1>

                <p className="mt-4 text-sm font-medium text-violet-100">
                  Commerce with Manusha Gamage
                </p>
              </div>
            </div>

            {/* COURSE INFORMATION */}
            <div className="p-6 sm:p-12">

              <div className="grid gap-4 sm:grid-cols-2">

                <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                      <Wallet size={21} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Monthly Course Fee
                      </p>
                      <p className="mt-1 text-xl font-black text-violet-800">
                        {Number(course.monthly_fee_lkr) > 0
                          ? `LKR ${Number(course.monthly_fee_lkr).toLocaleString()}`
                          : 'Free'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                      <Clock size={21} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        Learning Type
                      </p>
                      <p className="mt-1 text-base font-extrabold text-indigo-800">
                        Online Learning
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* DESCRIPTION */}
              <div className="mt-10">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                    <BookOpen size={21} />
                  </div>

                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      About This Course
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      පාඨමාලාව පිළිබඳ විස්තර
                    </p>
                  </div>
                </div>

                <p className="mt-5 whitespace-pre-line text-sm leading-8 text-slate-600 sm:text-base">
                  {course.description}
                </p>
              </div>

              {/* JOIN STEPS */}
              <div className="mt-12 rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50/80 via-white to-indigo-50/80 p-6 sm:p-9">

                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md">
                    <CheckCircle2 size={22} />
                  </div>

                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      How to Join
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      පන්තියට සම්බන්ධ වන ආකාරය
                    </p>
                  </div>
                </div>

                <ol className="mt-8 space-y-6">

                  {[
                    {
                      title: 'Register as a Student',
                      description: 'නොමිලේ ශිෂ්‍ය ගිණුමක් සාදා ලියාපදිංචි වන්න.',
                    },
                    {
                      title: 'Wait for Account Approval',
                      description: 'ගුරුවරයා විසින් ඔබගේ ගිණුම පරීක්ෂා කර අනුමත කරනු ලැබේ.',
                    },
                    {
                      title: 'Request Course Enrollment',
                      description: 'Student Portal එකෙන් ඔබට අවශ්‍ය පාඨමාලාව සඳහා ඉල්ලීමක් යොමු කරන්න.',
                    },
                    {
                      title: 'Pay and Start Learning',
                      description: 'පාඨමාලා ලියාපදිංචිය අනුමත වූ පසු මාසික ගාස්තුව ගෙවා ඉගෙනීම ආරම්භ කරන්න.',
                    },
                  ].map((step, index) => (
                    <li key={step.title} className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-sm font-black text-white shadow-md shadow-violet-200">
                        {index + 1}
                      </span>

                      <div className="pt-1">
                        <p className="font-extrabold text-slate-900">
                          {step.title}
                        </p>
                        <p className="mt-2 text-sm leading-7 text-slate-500">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}

                </ol>
              </div>

              {/* ACTIONS */}
              <div className="mt-10 flex flex-col gap-3 border-t border-violet-100 pt-8 sm:flex-row">

                <Link
                  to="/register"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 text-sm font-extrabold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <CheckCircle2 size={17} />
                  Register as a Student
                  <ArrowRight size={16} />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-6 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
                >
                  I Already Have an Account
                </Link>

              </div>

            </div>
          </article>
        )}
      </div>
    </div>
  )
}
