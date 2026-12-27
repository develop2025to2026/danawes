
import {
  GraduationCap,
  Award,
  BriefcaseBusiness,
  Building2,
  BookOpen,
  Target,
  ShieldCheck,
  TrendingUp,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react'
import { usePageMeta } from '../../lib/seo'

const qualifications = [
  {
    icon: GraduationCap,
    title: 'කැලණිය විශ්වවිද්‍යාලය',
    subtitle: 'B.B.Mgt (Hons)',
    description:
      'Auditing and Forensic Accounting පිළිබඳ ගෞරව උපාධිය.',
  },
  {
    icon: Award,
    title: 'CA Sri Lanka',
    subtitle: 'Corporate Level',
    description:
      'ශ්‍රී ලංකා වරලත් ගණකාධිකාරී වෘත්තීය සුදුසුකම හදාරමින් සිටී.',
  },
  {
    icon: BriefcaseBusiness,
    title: 'KPMG Sri Lanka',
    subtitle: 'Professional Experience',
    description:
      'විගණනය, වෝහාරික විගණනය සහ අනුකූලතා විගණනය පිළිබඳ පුහුණුව හා සේවා පළපුරුද්ද.',
  },
  {
    icon: Building2,
    title: 'වාණිජ බැංකු ක්ෂේත්‍රය',
    subtitle: 'Executive Officer',
    description:
      'ශ්‍රී ලංකාවේ ප්‍රමුඛ පෙළේ වාණිජ බැංකුවක විධායක නිලධාරියෙකු ලෙස කටයුතු කරයි.',
  },
]

const gradients = [
  'from-violet-500 to-indigo-500',
  'from-indigo-500 to-blue-500',
  'from-blue-500 to-violet-500',
  'from-violet-600 to-fuchsia-500',
]

export function About() {
  usePageMeta(
    'About the Teacher | Learn with Manusha',
    'Meet Manusha Gamage — Commerce teacher behind the Learn with Manusha online O/L classes.'
  )

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#fafaff] text-slate-800">

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-200/40 blur-[100px]" />
        <div className="absolute -right-40 top-[35rem] h-96 w-96 rounded-full bg-indigo-200/40 blur-[100px]" />
        <div className="absolute left-1/2 top-[75rem] h-80 w-80 -translate-x-1/2 rounded-full bg-blue-100/40 blur-[100px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8">

        
        {/* Hero Header */}
        <header className="relative isolate mb-14 overflow-hidden rounded-[2rem] border border-violet-200/70 bg-gradient-to-br from-white via-[#f5f1ff] to-[#edf5ff] shadow-[0_20px_70px_rgba(99,70,229,0.13)] sm:mb-20">

          {/* Hero Background */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-violet-400/30 blur-[90px]" />
            <div className="absolute -right-32 top-0 h-[30rem] w-[30rem] rounded-full bg-blue-400/30 blur-[100px]" />
            <div className="absolute bottom-[-12rem] left-1/3 h-[28rem] w-[28rem] rounded-full bg-fuchsia-300/20 blur-[100px]" />

            <div
              className="absolute inset-0 opacity-[0.10]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(91,65,190,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(91,65,190,0.6) 1px, transparent 1px)',
                backgroundSize: '38px 38px',
              }}
            />

            <div className="absolute -right-20 top-10 h-72 w-72 rounded-full border border-violet-400/30" />
            <div className="absolute -right-5 top-24 h-52 w-52 rounded-full border border-indigo-400/30" />
            <div className="absolute -left-20 bottom-0 h-64 w-64 rounded-full border border-violet-400/25" />

            <span className="absolute -bottom-8 left-1/2 hidden -translate-x-1/2 select-none whitespace-nowrap text-[180px] font-black tracking-tighter text-violet-900/[0.045] lg:block">
              MANUSHA
            </span>

            <div className="absolute inset-0 bg-white/10" />
          </div>

          {/* Hero Content */}
          <div className="relative grid items-center gap-12 px-5 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:px-14 lg:py-20">

            {/* Left Content */}
            <div className="relative z-10 min-w-0 text-center lg:text-left">

              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-300/70 bg-white/75 px-5 py-2.5 text-xs font-bold text-violet-800 shadow-lg shadow-violet-200/30 backdrop-blur-xl">
                <Sparkles size={16} />
                අපගේ ගුරුවරයා
              </div>

              <h1 className="text-balance text-3xl font-black tracking-tight text-slate-950 sm:text-5xl md:text-6xl lg:text-6xl xl:text-7xl">
                Commerce with
                <span className="mt-2 block bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 bg-clip-text text-transparent">
                  Manusha Gamage
                </span>
              </h1>

              <div className="mt-8 flex items-center justify-center gap-2 lg:justify-start">
                <span className="h-1 w-10 rounded-full bg-violet-400" />
                <span className="h-1.5 w-16 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 shadow-md shadow-violet-300/50" />
                <span className="h-1 w-10 rounded-full bg-blue-400" />
              </div>

              <p className="mx-auto mt-7 max-w-xl text-pretty text-sm font-medium leading-8 text-slate-700 sm:text-base sm:leading-9 lg:mx-0">
                ව්‍යාපාර හා ගිණුම්කරණ අධ්‍යයනය තුළින් සිසුන්ගේ
                දැනුම, කුසලතා සහ අනාගත අරමුණු ශක්තිමත් කිරීම
                අපගේ ප්‍රධාන අරමුණයි.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3 text-[11px] font-extrabold tracking-[0.2em] text-violet-800 sm:text-xs lg:justify-start">
                <span className="rounded-full border border-violet-200/70 bg-white/60 px-4 py-2 backdrop-blur-md">
                  LEARN
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                <span className="rounded-full border border-violet-200/70 bg-white/60 px-4 py-2 backdrop-blur-md">
                  GROW
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                <span className="rounded-full border border-indigo-200/70 bg-white/60 px-4 py-2 backdrop-blur-md">
                  SUCCEED
                </span>
              </div>
            </div>

            {/* Right Side - Teacher Image */}
            <div className="relative mx-auto w-full max-w-[390px] lg:max-w-[420px]">

              <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-violet-300 via-indigo-200 to-blue-200 opacity-70 blur-xl" />

              <div className="absolute -right-7 -top-7 h-32 w-32 rounded-full border border-violet-300/50 bg-violet-100/30" />
              <div className="absolute -bottom-7 -left-7 h-28 w-28 rounded-full border border-blue-300/50 bg-blue-100/30" />

              <div className="relative overflow-hidden rounded-[2rem] border-[5px] border-white/90 bg-slate-100 shadow-[0_25px_70px_rgba(79,70,229,0.22)]">

                <img
                  src="/images/manusha-gamage.png"
                  alt="Manusha Gamage - Commerce Educator"
                  className="aspect-[4/5] w-full object-cover object-center"
                />

                <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">

                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Commerce Educator
                  </div>

                  <p className="text-xl font-extrabold text-white sm:text-2xl">
                    Manusha Gamage
                  </p>

                  <p className="mt-2 max-w-sm text-xs leading-6 text-white/85 sm:text-sm">
                    B.B.Mgt (Hons) in Auditing and Forensic Accounting
                  </p>
                </div>
              </div>

              {/* Qualification Floating Card */}
              <div className="absolute -left-5 top-10 hidden items-center gap-2 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-xl shadow-violet-100/60 sm:flex">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <GraduationCap size={21} />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400">
                    Qualification
                  </p>
                  <p className="text-xs font-extrabold text-slate-800">
                    B.B.Mgt (Hons)
                  </p>
                </div>
              </div>

              {/* Experience Floating Card */}
              <div className="absolute -bottom-5 -right-3 hidden items-center gap-2 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-xl shadow-indigo-100/60 md:flex">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <Award size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400">
                    Professional
                  </p>
                  <p className="text-xs font-extrabold text-slate-800">
                    Commerce Education
                  </p>
                </div>
              </div>

            </div>
          </div>
        </header>


        {/* Teacher Profile */}
        <section className="relative overflow-hidden rounded-[2rem] border border-white bg-white/85 shadow-[0_20px_80px_rgba(79,70,229,0.09)] backdrop-blur-xl">

          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500" />

          <div className="grid items-center gap-10 p-5 sm:p-9 md:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:p-14">

            {/* Teacher Image */}
            <div className="relative mx-auto w-full max-w-md">

              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-violet-200 via-indigo-100 to-blue-100 opacity-80 blur-sm" />

              <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-violet-200/70 bg-violet-100/40" />

              <div className="absolute -bottom-5 -left-5 h-24 w-24 rounded-full border border-indigo-200/70 bg-indigo-100/40" />

              <div className="relative overflow-hidden rounded-[1.6rem] border border-white bg-slate-100 shadow-[0_20px_50px_rgba(30,41,59,0.16)]">
                <img
                  src="/images/manusha-3.png"
                  alt="Manusha Gamage"
                  className="aspect-[4/5] w-full object-cover object-center"
                />

                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Commerce Educator
                  </div>

                  <p className="text-xl font-extrabold text-white sm:text-2xl">
                    Manusha Gamage
                  </p>

                  <p className="mt-2 max-w-sm text-xs leading-6 text-white/80 sm:text-sm">
                    B.B.Mgt (Hons) in Auditing and Forensic Accounting
                  </p>
                </div>
              </div>

              <div className="absolute -right-3 top-8 hidden items-center gap-2 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-xl shadow-violet-100/60 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <GraduationCap size={19} />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400">
                    Qualification
                  </p>
                  <p className="text-xs font-extrabold text-slate-800">
                    B.B.Mgt (Hons)
                  </p>
                </div>
              </div>
            </div>

            {/* Teacher Introduction */}
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-violet-600">
                <span className="h-2 w-2 rounded-full bg-violet-500" />
                Meet Your Teacher
              </span>

              <h2 className="mt-5 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                ඔබගේ ගුරුවරයා
              </h2>

              <div className="mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />

              <div className="mt-7 space-y-5 text-sm leading-8 text-slate-600 sm:text-base sm:leading-9">
                <p>
                  ඔබගේ ගුරුවරයා මාතර ශාන්ත තෝමස් කුමර
                  විද්‍යාලයේ කීර්තිමත් ආදි ශිෂ්‍යයෙකු වන අතර
                  අ.පො.ස. උසස් පෙළ වාණිජ විෂය ධාරාවෙන්
                  අධ්‍යාපනය හදාරා කැලණිය විශ්වවිද්‍යාලයට
                  තේරී පත්විය.
                </p>

                <p>
                  එම විශ්වවිද්‍යාලයෙන් විගණනය හා වෝහාරික
                  ගිණුම්කරණය පිළිබඳ ගෞරව උපාධියක්
                  (B.B.Mgt (Hons) in Auditing and Forensic
                  Accounting) හිමිකරගෙන ඇත.
                </p>

                <p>
                  එමෙන්ම ශ්‍රී ලංකා වරලත් ගණකාධිකාරී
                  ආයතනයේ (CA Sri Lanka) වරලත් ගණකාධිකාරී
                  වෘත්තීය සුදුසුකම ලබාගැනීමේ අරමුණින්
                  ආයතනික මට්ටම (Corporate Level) හදාරමින් සිටී.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-2.5">
                <span className="rounded-xl border border-violet-100 bg-violet-50/80 px-4 py-2.5 text-xs font-bold text-violet-700">
                  B.B.Mgt (Hons)
                </span>
                <span className="rounded-xl border border-indigo-100 bg-indigo-50/80 px-4 py-2.5 text-xs font-bold text-indigo-700">
                  CA Sri Lanka
                </span>
                <span className="rounded-xl border border-blue-100 bg-blue-50/80 px-4 py-2.5 text-xs font-bold text-blue-700">
                  KPMG Sri Lanka
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Qualifications */}
        <section className="mt-20 sm:mt-28">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-violet-600">
              Qualifications & Experience
            </span>

            <h2 className="mt-4 text-balance text-2xl font-black tracking-tight text-slate-950 sm:text-3xl md:text-4xl">
              අධ්‍යාපනික හා වෘත්තීය සුදුසුකම්
            </h2>

            <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />

            <p className="mt-5 text-sm leading-8 text-slate-500 sm:text-base">
              අධ්‍යාපනික දැනුම සහ වෘත්තීය අත්දැකීම්
              එකට එක් කරමින් සිසුන්ට ගුණාත්මක අධ්‍යාපනයක් ලබාදීම.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
            {qualifications.map((item, index) => {
              const Icon = item.icon

              return (
                <article
                  key={item.title}
                  className="group relative flex min-w-0 flex-col overflow-hidden rounded-[1.6rem] border border-violet-100/80 bg-white/90 p-6 shadow-[0_8px_30px_rgba(30,41,59,0.035)] transition-all duration-300 hover:-translate-y-1.5 hover:border-violet-200 hover:shadow-[0_20px_45px_rgba(109,40,217,0.10)] sm:p-8"
                >
                  <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gradient-to-br from-violet-100 to-indigo-50 opacity-70 transition-transform duration-500 group-hover:scale-150" />

                  <div className="relative flex items-center justify-between">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${gradients[index]} text-white shadow-lg shadow-violet-200/50 transition-transform duration-300 group-hover:scale-105`}>
                      <Icon size={25} strokeWidth={1.8} />
                    </div>

                    <span className="text-xs font-black tracking-widest text-slate-200">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="relative mt-7 break-words text-lg font-extrabold leading-7 text-slate-900 sm:text-xl">
                    {item.title}
                  </h3>

                  <p className="relative mt-2 text-xs font-extrabold tracking-wide text-violet-700 sm:text-sm">
                    {item.subtitle}
                  </p>

                  <p className="relative mt-4 flex-1 text-sm leading-8 text-slate-500">
                    {item.description}
                  </p>

                  <div className="relative mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
                    <span className="h-1 w-10 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-300 group-hover:w-16" />
                    <ArrowUpRight
                      size={18}
                      className="text-slate-300 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-violet-600"
                    />
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* Teaching Experience */}
        <section className="relative mt-20 overflow-hidden rounded-[2rem] border border-violet-100/80 bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-6 shadow-[0_15px_50px_rgba(79,70,229,0.06)] sm:mt-28 sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-200/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-indigo-200/30 blur-3xl" />

          <div className="relative flex flex-col gap-7 sm:flex-row sm:items-start sm:gap-9">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-700 shadow-lg shadow-violet-100/70">
              <ShieldCheck size={30} strokeWidth={1.7} />
            </div>

            <div className="min-w-0">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-violet-600">
                Teaching Approach
              </span>

              <h2 className="mt-3 text-xl font-black leading-snug text-slate-950 sm:text-2xl md:text-3xl">
                අපගේ ඉගැන්වීමේ විශේෂත්වය
              </h2>

              <div className="mt-4 h-1 w-14 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />

              <p className="mt-6 text-sm leading-8 text-slate-600 sm:text-base sm:leading-9">
                මෙම අධ්‍යාපනික හා වෘත්තීය පසුබිම ඔස්සේ ලබාගත්
                දැනුම සහ අත්දැකීම් සිසුන්ට ප්‍රායෝගිකව හා
                සරලව ලබාදීම අපගේ ඉගැන්වීමේ විශේෂත්වයකි.
              </p>
            </div>
          </div>
        </section>

        {/* Vision */}
        <section className="mt-20 sm:mt-28">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="min-w-0">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-violet-600">
                Our Vision
              </span>

              <h2 className="mt-4 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl md:text-4xl">
                අපගේ දැක්ම
              </h2>

              <div className="mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />

              <div className="mt-7 space-y-5 text-sm leading-8 text-slate-600 sm:text-base sm:leading-9">
                <p>
                  Commerce with Manusha Gamage තුළින් අපගේ
                  අපේක්ෂාව වන්නේ වාණිජ විෂය සිසුන්ට පහසුවෙන්
                  අවබෝධ කරගත හැකි, ආකර්ෂණීය හා ක්‍රමානුකූල
                  විෂයයක් බවට පත් කිරීමයි.
                </p>

                <p>
                  මූලික සංකල්පවල සිට විභාග ප්‍රශ්නවලට සාර්ථකව
                  පිළිතුරු සැපයීම දක්වා සිසුන්ගේ දැනුම
                  ක්‍රමානුකූලව වර්ධනය කරමින්, අ.පො.ස. සාමාන්‍ය
                  පෙළ ව්‍යාපාර හා ගිණුම්කරණ අධ්‍යයනය විෂය
                  සඳහා ඉහළ සාමාර්ථයක් ලබාගැනීමට අවශ්‍ය
                  මඟපෙන්වීම ලබාදීම අපගේ අරමුණයි.
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[2rem] border border-violet-100 bg-white p-7 shadow-[0_15px_50px_rgba(79,70,229,0.08)] sm:p-10">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-100/70 blur-2xl" />
              <div className="absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-indigo-100/70 blur-2xl" />

              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
                  <Target size={30} strokeWidth={1.7} />
                </div>

                <span className="mt-8 block text-[11px] font-extrabold uppercase tracking-[0.18em] text-violet-600">
                  Our Goal
                </span>

                <h3 className="mt-3 text-xl font-black leading-snug text-slate-950 sm:text-2xl">
                  ඔබගේ සාර්ථකත්වය අපගේ අරමුණයි
                </h3>

                <p className="mt-5 text-sm leading-8 text-slate-500">
                  දැනුම, පුහුණුව සහ නිවැරදි මඟපෙන්වීම
                  තුළින් විභාගයට විශ්වාසයෙන් මුහුණ දීමට
                  සිසුන් සූදානම් කිරීම.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50 p-4 text-violet-800">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                    <TrendingUp size={22} />
                  </div>

                  <div>
                    <p className="text-sm font-extrabold">
                      Learn • Practice • Achieve
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-violet-600">
                      Knowledge. Practice. Success.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing */}
        <footer className="mt-20 border-t border-violet-100 pt-10 text-center sm:mt-28 sm:pt-14">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-100 bg-white text-violet-700 shadow-sm">
            <BookOpen size={22} />
          </div>

          <p className="mt-5 text-lg font-black tracking-tight text-slate-950 sm:text-xl">
            Commerce with Manusha Gamage
          </p>

          <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />

          <p className="mt-4 text-sm leading-7 text-slate-500">
            දැනුමෙන් සවිමත් අනාගතයක් වෙනුවෙන්.
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 text-[10px] font-extrabold tracking-[0.2em] text-slate-300">
            <span>LEARN</span>
            <span className="h-1 w-1 rounded-full bg-violet-400" />
            <span>GROW</span>
            <span className="h-1 w-1 rounded-full bg-violet-400" />
            <span>SUCCEED</span>
          </div>
        </footer>

      </div>
    </main>
  )
}
