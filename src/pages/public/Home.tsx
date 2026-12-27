import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
     ArrowRight,
     ArrowUpRight,
     BadgeCheck,
     BookOpen,
     CalendarCheck,
     CheckCircle2,
     ChevronLeft,
     ChevronRight,
     GraduationCap,
     Landmark,
     MessageCircle,
     PlayCircle,
     ShieldCheck,
     Sparkles,
     Users,
     Video,
     Target,
     Trophy,
     Clock,
} from 'lucide-react'

import { useAsync } from '../../lib/useAsync'
import { publicApi } from '../../lib/api/public'
import { usePageMeta } from '../../lib/seo'
import { CourseCard } from '../../components/public/CourseCard'
import { SITE_SOCIAL_LINKS, type SiteSocialLink } from '../../lib/site-config'

const TEACHER_IMAGES = [
     '/images/manusha-1.png',
     '/images/manusha-2.png',
     '/images/manusha-3.png',
     '/images/manusha-4.png',
]

const SOCIAL_TONES: Record<SiteSocialLink['id'], string> = {
     facebook: 'bg-blue-50 text-[#1877F2]',
     youtube: 'bg-red-50 text-[#FF0000]',
     tiktok: 'bg-slate-100 text-slate-900',
     whatsapp: 'bg-emerald-50 text-emerald-600',
}

const BENEFITS = [
     {
       icon: BookOpen,
       title: 'Clear Concept Explanations',
       siTitle: 'සරල පැහැදිලි කිරීම්',
       description:
         'Understand Business and Accounting Studies concepts through simple, structured explanations.',
       siDescription:
         'ව්‍යාපාර හා ගිණුම්කරණ අධ්‍යයනය විෂය කරුණු සරලව හා ක්‍රමානුකූලව තේරුම් ගනිමු.',
       color: 'bg-violet-50 text-violet-600',
     },
     {
       icon: Video,
       title: 'Recorded Lessons',
       siTitle: 'පටිගත කළ පාඩම්',
       description:
         'Revise lessons at your own pace and revisit important topics whenever you need.',
       siDescription:
         'ඔබට පහසු වේලාවක පාඩම් නැවත නරඹා අමාරු කරුණු නැවත ඉගෙන ගන්න.',
       color: 'bg-blue-50 text-blue-600',
     },
     {
       icon: CalendarCheck,
       title: 'Live Online Classes',
       siTitle: 'සජීවී Online පන්ති',
       description:
         'Follow scheduled lessons and develop your knowledge with guided learning.',
       siDescription:
         'නියමිත වේලාවට Online පන්තිවලට සම්බන්ධ වී ක්‍රමානුකූලව ඉගෙන ගන්න.',
       color: 'bg-orange-50 text-orange-600',
     },
     {
       icon: Target,
       title: 'Exam-focused Practice',
       siTitle: 'විභාග පුහුණුව',
       description:
         'Improve your understanding through question papers, practice and revision.',
       siDescription:
         'ප්‍රශ්න පත්‍ර හා අභ්‍යාස මඟින් විභාගයට අවශ්‍ය දැනුම සහ පුහුණුව වර්ධනය කරගන්න.',
       color: 'bg-emerald-50 text-emerald-600',
     },
]

function TeacherSlider() {
     const [activeIndex, setActiveIndex] = useState(0)

     useEffect(() => {
       const interval = window.setInterval(() => {
         setActiveIndex((current) => (current + 1) % TEACHER_IMAGES.length)
       }, 4500)

       return () => window.clearInterval(interval)
     }, [])

     const previousImage = () => {
       setActiveIndex(
         (current) =>
           (current - 1 + TEACHER_IMAGES.length) % TEACHER_IMAGES.length
       )
     }

     const nextImage = () => {
       setActiveIndex((current) => (current + 1) % TEACHER_IMAGES.length)
     }

     return (
       <div className="relative mx-auto w-full max-w-[470px] px-3 py-8 sm:px-6 lg:py-4">
         <div className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-300/30 blur-3xl sm:h-[370px] sm:w-[370px]" />
         <div className="absolute right-8 top-5 h-16 w-16 rotate-12 rounded-2xl border border-violet-200/80" />
         <div className="absolute bottom-8 left-4 h-12 w-12 rounded-full border-2 border-blue-200/80" />

         <div className="relative mx-auto max-w-[340px]">
           <div className="absolute inset-x-3 bottom-0 top-6 rounded-[2rem] bg-gradient-to-br from-violet-300 to-blue-200" />

           <div className="relative mx-auto aspect-[4/5] max-h-[470px] overflow-hidden rounded-[2rem] border-2 border-white/80 bg-violet-100 shadow-[0_25px_65px_rgba(99,102,241,0.22)]">
             {TEACHER_IMAGES.map((image, index) => (
               <img
                 key={image}
                 src={image}
                 alt={`Manusha Gamage - Teacher ${index + 1}`}
                 loading={index === 0 ? 'eager' : 'lazy'}
                 className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-1000 ${
                   activeIndex === index
                     ? 'scale-100 opacity-100'
                     : 'scale-105 opacity-0'
                 }`}
               />
             ))}
           </div>

           <div className="absolute -left-2 top-[20%] z-10 flex items-center gap-2 rounded-2xl border border-white bg-white/95 px-3 py-3 shadow-lg backdrop-blur sm:-left-8">
             <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
               <GraduationCap size={21} />
             </div>
             <div>
               <p className="text-xs font-bold text-ink-900">Academic</p>
               <p className="text-[10px] text-ink-500">B.B.Mgt (Hons)</p>
             </div>
           </div>

           <div className="absolute -right-2 bottom-[20%] z-10 flex items-center gap-2 rounded-2xl border border-white bg-white/95 px-3 py-3 shadow-lg backdrop-blur sm:-right-8">
             <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
               <BadgeCheck size={21} />
             </div>
             <div>
               <p className="text-xs font-bold text-ink-900">Professional</p>
               <p className="text-[10px] text-ink-500">Commerce Educator</p>
             </div>
           </div>

           <div className="absolute -right-2 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violet-600 shadow-lg">
             <Sparkles size={19} />
           </div>
         </div>

         <div className="relative mt-7 flex items-center justify-center gap-4">
           <button
             type="button"
             onClick={previousImage}
             aria-label="Previous image"
             className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-600 transition hover:border-violet-300 hover:text-violet-700"
           >
             <ChevronLeft size={18} />
           </button>

           <div className="flex items-center gap-2">
             {TEACHER_IMAGES.map((image, index) => (
               <button
                 key={image}
                 type="button"
                 onClick={() => setActiveIndex(index)}
                 aria-label={`Show image ${index + 1}`}
                 className={`h-2 rounded-full transition-all duration-300 ${
                   activeIndex === index
                     ? 'w-7 bg-violet-600'
                     : 'w-2 bg-violet-200'
                 }`}
               />
             ))}
           </div>

           <button
             type="button"
             onClick={nextImage}
             aria-label="Next image"
             className="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-600 transition hover:border-violet-300 hover:text-violet-700"
           >
             <ChevronRight size={18} />
           </button>
         </div>
       </div>
     )
}

function SocialIcon({ id }: { id: SiteSocialLink['id'] }) {
     const paths: Record<SiteSocialLink['id'], string> = {
       facebook:
         'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
       youtube:
         'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
       tiktok:
         'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
       whatsapp:
         'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.05-.52-.099-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.173-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z',
     }

     return (
       <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="currentColor">
         <path d={paths[id]} />
       </svg>
     )
}

function SectionHeading({
     eyebrow,
     title,
     description,
}: {
     eyebrow: string
     title: string
     description?: string
}) {
     return (
       <div className="mx-auto max-w-2xl text-center">
         <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-600">
           {eyebrow}
         </p>
         <h2 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-ink-900 sm:text-3xl lg:text-4xl">
           {title}
         </h2>
         {description && (
           <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-ink-500 sm:text-[15px]">
             {description}
           </p>
         )}
       </div>
     )
}

export function Home() {
     usePageMeta(
       '2027 & 2028 O/L Commerce Classes | Manusha Gamage',
       'Business and Accounting Studies classes for Grade 10 students preparing for O/L 2028 and Grade 11 students preparing for O/L 2027. 2027 සහ 2028 සාමාන්‍ය පෙළ සිසුන් සඳහා Commerce පන්ති.'
     )

     const {
       data: courses,
       loading,
       error,
     } = useAsync(() => publicApi.listCourses(), [])

     const featured = (courses ?? [])
       .filter((course) => course.is_active)
       .slice(0, 3)
     return (
       <main className="home-page overflow-hidden">
         <style>{`
           .home-page {
             --home-purple: #6d28d9;
             --home-blue: #2563eb;
           }

           .home-page .home-si {
             display: block;
             margin-top: 0.35rem;
             font-family: 'Noto Sans Sinhala', 'Segoe UI', sans-serif;
             font-size: 0.78em;
             font-weight: 600;
             line-height: 1.7;
             letter-spacing: 0;
             overflow-wrap: anywhere;
             word-break: normal;
           }

           .home-page .home-si-inline {
             font-family: 'Noto Sans Sinhala', 'Segoe UI', sans-serif;
             font-size: 0.88em;
             line-height: 1.75;
             letter-spacing: 0;
             overflow-wrap: anywhere;
           }

           .home-page .home-si-small {
             font-family: 'Noto Sans Sinhala', 'Segoe UI', sans-serif;
             font-size: 0.82em;
             line-height: 1.7;
             overflow-wrap: anywhere;
           }

           .home-page h1,
           .home-page h2,
           .home-page h3,
           .home-page p {
             overflow-wrap: anywhere;
           }

           /* HERO BACKGROUND */

           .home-page .hero-grid {
             background-image:
               linear-gradient(rgba(124, 58, 237, 0.10) 1px, transparent 1px),
               linear-gradient(90deg, rgba(124, 58, 237, 0.10) 1px, transparent 1px);
             background-size: 38px 38px;
             mask-image: linear-gradient(to bottom, black 0%, black 65%, transparent 100%);
           }

           .home-page .hero-dot-pattern {
             background-image: radial-gradient(rgba(109, 40, 217, 0.28) 1.5px, transparent 1.5px);
             background-size: 15px 15px;
           }

           .home-page .hero-ring {
             border: 1px solid rgba(124, 58, 237, 0.18);
           }

           .home-page .hero-watermark {
             font-weight: 900;
             line-height: 1;
             letter-spacing: -0.09em;
             color: rgba(109, 40, 217, 0.075);
             user-select: none;
           }

           @media (max-width: 640px) {
             .home-page .home-si {
               font-size: 0.74em;
               line-height: 1.75;
             }

             .home-page .home-si-inline {
               font-size: 0.84em;
               line-height: 1.75;
             }
           }

           @media (prefers-reduced-motion: reduce) {
             .home-page *,
             .home-page *::before,
             .home-page *::after {
               scroll-behavior: auto !important;
               animation-duration: 0.01ms !important;
               transition-duration: 0.01ms !important;
             }
           }
         `}</style>

         {/* HERO SECTION */}

         <section className="relative isolate overflow-hidden bg-gradient-to-br from-white via-[#f5f1ff] to-[#edf5ff]">

           {/* Background grid */}
           <div className="hero-grid pointer-events-none absolute inset-0" />

           {/* Large gradient glows */}
           <div className="pointer-events-none absolute -right-36 -top-40 h-[480px] w-[480px] rounded-full bg-violet-300/40 blur-3xl" />
           <div className="pointer-events-none absolute -bottom-44 -left-36 h-[460px] w-[460px] rounded-full bg-blue-300/40 blur-3xl" />

           {/* Additional violet glow */}
           <div className="pointer-events-none absolute left-[35%] top-[10%] h-[260px] w-[260px] rounded-full bg-fuchsia-200/30 blur-[100px]" />

           {/* Decorative circles - right */}
           <div className="pointer-events-none absolute -right-24 top-12 hidden h-[430px] w-[430px] rounded-full hero-ring lg:block" />
           <div className="pointer-events-none absolute -right-8 top-28 hidden h-[300px] w-[300px] rounded-full hero-ring lg:block" />
           <div className="pointer-events-none absolute right-20 top-48 hidden h-[130px] w-[130px] rounded-full hero-ring lg:block" />

           {/* Decorative circles - left */}
           <div className="pointer-events-none absolute -left-32 top-[28%] hidden h-[340px] w-[340px] rounded-full hero-ring lg:block" />
           <div className="pointer-events-none absolute -left-12 top-[35%] hidden h-[190px] w-[190px] rounded-full hero-ring lg:block" />

           {/* Dot patterns */}
           <div className="hero-dot-pattern pointer-events-none absolute right-[5%] top-[18%] hidden h-28 w-28 opacity-50 lg:block" />
           <div className="hero-dot-pattern pointer-events-none absolute bottom-[20%] left-[5%] hidden h-24 w-24 opacity-40 lg:block" />

           {/* 2027 watermark */}
           <div className="pointer-events-none absolute right-[7%] top-12 hidden select-none lg:block">
             <span className="hero-watermark text-[190px]">
               2027
             </span>
           </div>

           {/* 2028 watermark */}
           <div className="pointer-events-none absolute -bottom-4 left-[36%] hidden select-none lg:block">
             <span className="hero-watermark text-[130px]">
               2028
             </span>
           </div>

           {/* Decorative label */}
           <div className="pointer-events-none absolute left-[42%] top-[17%] hidden -rotate-12 select-none lg:block">
             <span className="text-xs font-black uppercase tracking-[0.5em] text-violet-800/20">
               LEARN • GROW • SUCCEED
             </span>
           </div>

           {/* Small decorative square */}
           <div className="pointer-events-none absolute right-[35%] top-[12%] hidden h-12 w-12 rotate-12 rounded-xl border-2 border-violet-300/40 lg:block" />

           {/* Small decorative circle */}
           <div className="pointer-events-none absolute left-[38%] bottom-[22%] hidden h-7 w-7 rounded-full border-2 border-blue-300/50 lg:block" />

           {/* Decorative dots */}
           <div className="pointer-events-none absolute right-[42%] bottom-[18%] hidden h-3 w-3 rounded-full bg-violet-400/40 lg:block" />
           <div className="pointer-events-none absolute right-[39%] bottom-[23%] hidden h-2 w-2 rounded-full bg-blue-400/50 lg:block" />

           <div className="container-page relative grid items-center gap-8 py-12 sm:py-16 lg:min-h-[650px] lg:grid-cols-2 lg:gap-10 lg:py-16">
             <div className="relative z-10 max-w-xl">
               <div className="mb-5 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-violet-200/80 bg-white/85 px-4 py-2 text-xs font-bold text-violet-700 shadow-sm backdrop-blur">
                 <Sparkles size={15} className="shrink-0" />
                 <span>O/L 2027 & 2028</span>
                 <span className="text-violet-300">•</span>
                 <span className="home-si-small">2027 සහ 2028 සාමාන්‍ය පෙළ</span>
               </div>

               <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 sm:text-xs">
                 Grade 10 & Grade 11 Students
                 <span className="ml-1 text-violet-400">|</span>
                 <span className="home-si-inline">10 සහ 11 ශ්‍රේණි සිසුන් සඳහා</span>
               </p>

               <h1 className="max-w-[650px] text-[2.45rem] font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-5xl lg:text-[58px]">
                 Your Commerce Journey Starts Here.
                 <span className="home-si mt-3 text-violet-700">
                   2027 සහ 2028 O/L ජයග්‍රහණයට අදම සූදානම් වෙමු!
                 </span>
               </h1>

               <p className="mt-6 max-w-lg text-sm leading-7 text-ink-600 sm:text-base sm:leading-8">
                 Build a strong foundation in Business and Accounting Studies
                 with clear explanations, structured lessons and guided learning.
                 <span className="mt-3 block font-medium text-ink-700 home-si-inline">
                   2027 O/L සහ 2028 O/L විභාග සඳහා සූදානම් වන සිසුන්ට
                   ව්‍යාපාර හා ගිණුම්කරණ අධ්‍යයනය විෂය මූලික කරුණු සිට
                   පියවරෙන් පියවර ඉගෙන ගෙන විශ්වාසයෙන් ඉදිරියට යාමට අප සමඟ එක්වන්න.
                 </span>
               </p>

               <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                 <Link
                   to="/courses"
                   className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-center text-sm font-bold text-white shadow-[0_8px_22px_rgba(124,58,237,0.22)] transition hover:-translate-y-0.5 hover:bg-violet-700"
                 >
                   Explore Classes
                   <span className="home-si-small">| පන්ති බලන්න</span>
                   <ArrowRight size={17} className="shrink-0" />
                 </Link>

                 <Link
                   to="/register"
                   className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white/90 px-6 py-3 text-center text-sm font-semibold text-ink-700 transition hover:border-violet-300 hover:text-violet-700"
                 >
                   <PlayCircle size={17} className="shrink-0" />
                   Register Now
                   <span className="home-si-small">| ලියාපදිංචි වන්න</span>
                 </Link>
               </div>

               <div className="mt-8 flex flex-col gap-3 text-xs font-medium text-ink-500 sm:flex-row sm:flex-wrap sm:gap-x-6">
                 <span className="flex items-start gap-2">
                   <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                   <span>
                     Learn Step by Step
                     <span className="home-si-small">පියවරෙන් පියවර ඉගෙනීම</span>
                   </span>
                 </span>
                 <span className="flex items-start gap-2">
                   <ShieldCheck size={16} className="mt-0.5 shrink-0 text-violet-600" />
                   <span>
                     Student Learning Portal
                     <span className="home-si-small">ශිෂ්‍ය ඉගෙනුම් පද්ධතිය</span>
                   </span>
                 </span>
               </div>
             </div>

             <div className="relative z-10 flex justify-center lg:justify-end">
               <TeacherSlider />
             </div>
           </div>

           {/* HIGHLIGHTS */}

           <div className="container-page relative z-10 pb-10">
             <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/90 bg-white/90 p-4 shadow-[0_12px_40px_rgba(30,41,59,0.07)] backdrop-blur sm:grid-cols-4 sm:p-6">
               {[
                 {
                   icon: BookOpen,
                   title: 'Grade 10 & 11',
                   description: '10 සහ 11 ශ්‍රේණි',
                   color: 'bg-violet-50 text-violet-600',
                 },
                 {
                   icon: Video,
                   title: 'Online Lessons',
                   description: 'Online පාඩම්',
                   color: 'bg-blue-50 text-blue-600',
                 },
                 {
                   icon: Users,
                   title: 'Student Focused',
                   description: 'සිසුන්ට මඟපෙන්වීම',
                   color: 'bg-orange-50 text-orange-600',
                 },
                 {
                   icon: Trophy,
                   title: 'O/L 2027 & 2028',
                   description: 'O/L විභාග ඉලක්ක',
                   color: 'bg-emerald-50 text-emerald-600',
                 },
               ].map((item) => {
                 const Icon = item.icon
                 return (
                   <div
                     key={item.title}
                     className="flex min-w-0 items-center gap-3 px-1 py-2 sm:px-3"
                   >
                     <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${item.color}`}>
                       <Icon size={20} />
                     </div>
                     <div className="min-w-0">
                       <p className="text-xs font-bold text-ink-900 sm:text-sm">
                         {item.title}
                       </p>
                       <p className="home-si-small mt-1 text-ink-500">
                         {item.description}
                       </p>
                     </div>
                   </div>
                 )
               })}
             </div>
           </div>
         </section>

         {/* LEARNING PATH */}

         <section className="container-page section-pad">
           <SectionHeading
             eyebrow="Choose Your O/L Batch | ඔබේ O/L කණ්ඩායම තෝරගන්න"
             title="The Right Class for Your O/L Year."
             description="We offer Commerce classes for students preparing for both the 2027 and 2028 O/L examinations. ඔබ 2027 O/L හෝ 2028 O/L විභාගයට සූදානම් වන සිසුවෙකු වුවත්, ඔබට ගැළපෙන පන්තිය මෙහිදී තෝරාගත හැකිය."
           />

           <div className="mt-10 grid gap-6 md:grid-cols-2">
             <div className="group relative overflow-hidden rounded-3xl border border-violet-100 bg-white p-6 shadow-[0_8px_30px_rgba(30,41,59,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(109,40,217,0.10)] sm:p-8">
               <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-50 transition group-hover:scale-125" />
               <div className="relative">
                 <div className="flex flex-wrap items-center justify-between gap-3">
                   <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                     <GraduationCap size={27} />
                   </div>
                   <span className="rounded-full bg-violet-50 px-4 py-2 text-xs font-bold text-violet-700">
                     O/L 2027
                   </span>
                 </div>

                 <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600">
                   Grade 11 | 11 ශ්‍රේණිය
                   <span className="home-si-small mt-1">2027 වසරේ 11 ශ්‍රේණිය</span>
                 </p>

                 <h3 className="mt-3 text-xl font-extrabold leading-snug text-ink-900 sm:text-2xl">
                   Prepare for Your O/L Examination.
                   <span className="home-si text-violet-600">
                     2027 සාමාන්‍ය පෙළ විභාගයට සූදානම් වෙමු.
                   </span>
                 </h3>

                 <p className="mt-4 text-sm leading-7 text-ink-500">
                   Strengthen your subject knowledge, practise important
                   questions and improve your ability to answer examination
                   questions with confidence.
                   <span className="home-si-inline mt-2 block font-medium text-ink-600">
                     විෂය කරුණු නැවත අධ්‍යයනය කරමින්, වැදගත් ප්‍රශ්න
                     පුහුණු වෙමින් 2027 O/L විභාගයට හොඳින් සූදානම් වෙමු.
                   </span>
                 </p>

                 <ul className="mt-6 space-y-3">
                   {[
                     'Revise important subject areas | වැදගත් විෂය කොටස් නැවත අධ්‍යයනය',
                     'Practise examination questions | විභාග ප්‍රශ්න පුහුණුව',
                     'Improve answer-writing skills | පිළිතුරු ලිවීමේ හැකියාව වර්ධනය',
                   ].map((item) => (
                     <li key={item} className="flex items-start gap-2 text-sm leading-6 text-ink-600">
                       <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-600" />
                       <span>{item}</span>
                     </li>
                   ))}
                 </ul>

                 <Link
                   to="/courses"
                   className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-violet-700 transition hover:gap-3"
                 >
                   Explore 2027 O/L Classes
                   <ArrowRight size={17} />
                 </Link>
               </div>
             </div>

             <div className="group relative overflow-hidden rounded-3xl border border-blue-100 bg-white p-6 shadow-[0_8px_30px_rgba(30,41,59,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(59,130,246,0.10)] sm:p-8">
               <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue-50 transition group-hover:scale-125" />
               <div className="relative">
                 <div className="flex flex-wrap items-center justify-between gap-3">
                   <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                     <BookOpen size={27} />
                   </div>
                   <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
                     O/L 2028
                   </span>
                 </div>

                 <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600">
                   Grade 10 | 10 ශ්‍රේණිය
                   <span className="home-si-small mt-1">2027 වසරේ 10 ශ්‍රේණිය</span>
                 </p>

                 <h3 className="mt-3 text-xl font-extrabold leading-snug text-ink-900 sm:text-2xl">
                   Build a Strong Foundation.
                   <span className="home-si text-blue-600">
                     2028 O/L ගමනට ශක්තිමත් ආරම්භයක්.
                   </span>
                 </h3>

                 <p className="mt-4 text-sm leading-7 text-ink-500">
                   Develop a clear understanding of Business and Accounting
                   Studies concepts and build the knowledge needed for your
                   O/L journey.
                   <span className="home-si-inline mt-2 block font-medium text-ink-600">
                     Commerce විෂයේ මූලික කරුණු හොඳින් තේරුම් ගනිමින්,
                     ඉදිරි O/L විභාගයට අවශ්‍ය දැනුම ක්‍රමයෙන් ගොඩනඟා ගනිමු.
                   </span>
                 </p>

                 <ul className="mt-6 space-y-3">
                   {[
                     'Understand basic concepts | මූලික කරුණු තේරුම් ගැනීම',
                     'Develop subject knowledge | විෂය දැනුම වර්ධනය කිරීම',
                     'Build confidence step by step | ක්‍රමයෙන් විශ්වාසය ගොඩනැඟීම',
                   ].map((item) => (
                     <li key={item} className="flex items-start gap-2 text-sm leading-6 text-ink-600">
                       <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-600" />
                       <span>{item}</span>
                     </li>
                   ))}
                 </ul>

                 <Link
                   to="/courses"
                   className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-blue-700 transition hover:gap-3"
                 >
                   Explore 2028 O/L Classes
                   <ArrowRight size={17} />
                 </Link>
               </div>
             </div>
           </div>
         </section>

         {/* COURSES SECTION */}

         <section className="border-y border-violet-100 bg-[#FAF9FF]">
           <div className="container-page section-pad">
             <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
               <div>
                 <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 sm:text-xs">
                   Find Your Learning Path
                   <span className="home-si-small mt-1">ඔබට ගැළපෙන පන්තිය තෝරගන්න</span>
                 </p>
                 <h2 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-ink-900 sm:text-3xl lg:text-4xl">
                   O/L Commerce Classes
                   <span className="home-si text-violet-600">
                     2027 සහ 2028 O/L සඳහා Commerce පන්ති
                   </span>
                 </h2>
                 <p className="mt-3 max-w-xl text-sm leading-7 text-ink-500">
                   Explore available Business and Accounting Studies classes
                   for Grade 10 and Grade 11 students.
                   <span className="home-si-inline mt-2 block font-medium text-ink-600">
                     10 සහ 11 ශ්‍රේණිවල ඉගෙනුම ලබන සිසුන් සඳහා දැනට
                     ලබාගත හැකි පන්ති විස්තර බලන්න.
                   </span>
                 </p>
               </div>

               <Link
                 to="/courses"
                 className="inline-flex items-center gap-2 text-sm font-bold text-violet-700 transition hover:text-violet-900"
               >
                 View All Courses
                 <span className="home-si-small">සියලුම පන්ති</span>
                 <ArrowRight size={17} />
               </Link>
             </div>

             {loading && (
               <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                 {[1, 2, 3].map((item) => (
                   <div
                     key={item}
                     className="h-64 animate-pulse rounded-2xl bg-ink-100"
                   />
                 ))}
               </div>
             )}

             {error && (
               <div className="mt-9 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm leading-7 text-red-700">
                 Unable to load courses right now. Please try again later.
                 <span className="home-si-inline mt-1 block">
                   මේ මොහොතේ පන්ති විස්තර ලබාගත නොහැක. කරුණාකර පසුව නැවත උත්සාහ කරන්න.
                 </span>
               </div>
             )}

             {!loading && !error && featured.length === 0 && (
               <div className="mt-9 rounded-2xl border border-dashed border-ink-200 bg-white p-8 text-center sm:p-10">
                 <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                   <BookOpen size={28} />
                 </div>
                 <h3 className="mt-4 font-bold text-ink-900">
                   Courses Coming Soon
                   <span className="home-si-small">පන්ති විස්තර ඉක්මනින්</span>
                 </h3>
                 <p className="mt-2 text-sm text-ink-500">
                   New courses will be published here soon.
                   <span className="home-si-small mt-1 block">
                     නව පන්ති විස්තර ඉක්මනින් මෙහි පළ කරනු ඇත.
                   </span>
                 </p>
               </div>
             )}

             {!loading && !error && featured.length > 0 && (
               <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                 {featured.map((course) => (
                   <CourseCard key={course.id} course={course} />
                 ))}
               </div>
             )}
           </div>
         </section>

         {/* WHY CHOOSE US */}

         <section className="container-page section-pad">
           <SectionHeading
             eyebrow="A Better Way to Learn | ඉගෙනීමට හොඳ ක්‍රමයක්"
             title="Build Your Confidence for O/L."
             description="A learning experience designed to help students understand concepts, practise regularly and prepare with confidence for the 2027 and 2028 O/L examinations. විෂය කරුණු තේරුම්ගෙන, නිරන්තරයෙන් පුහුණුවීම් කරමින් විභාගයට සූදානම් වීමට උපකාරී වන ඉගෙනුම් අත්දැකීමක්."
           />

           <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
             {BENEFITS.map((benefit, index) => {
               const Icon = benefit.icon

               return (
                 <div
                   key={benefit.title}
                   className="group rounded-2xl border border-ink-100 bg-white p-5 shadow-[0_5px_25px_rgba(30,41,59,0.035)] transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-[0_15px_35px_rgba(109,40,217,0.09)] sm:p-6"
                 >
                   <div className="flex items-center justify-between">
                     <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${benefit.color}`}>
                       <Icon size={23} />
                     </div>
                     <span className="text-xs font-bold text-ink-300">
                       0{index + 1}
                     </span>
                   </div>

                   <h3 className="mt-6 text-base font-bold leading-snug text-ink-900">
                     {benefit.title}
                     <span className="home-si-small text-violet-700">
                       {benefit.siTitle}
                     </span>
                   </h3>
                   <p className="mt-3 text-sm leading-7 text-ink-500">
                     {benefit.description}
                     <span className="home-si-inline mt-2 block">
                       {benefit.siDescription}
                     </span>
                   </p>
                 </div>
               )
             })}
           </div>
         </section>

         {/* EARLY PREPARATION */}

         <section className="border-y border-violet-100 bg-[#FAF9FF]">
           <div className="container-page section-pad">
             <div className="grid items-center gap-10 lg:grid-cols-2">
               <div>
                 <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 sm:text-xs">
                   Prepare with Confidence
                   <span className="home-si-small mt-1">විශ්වාසයෙන් සූදානම් වෙමු</span>
                 </p>

                 <h2 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-ink-900 sm:text-3xl lg:text-4xl">
                   Your O/L Success Starts with the Right Preparation.
                   <span className="home-si text-violet-600">
                     O/L ජයග්‍රහණය සඳහා නිවැරදි සූදානමක් අදම අරඹන්න.
                   </span>
                 </h2>

                 <p className="mt-5 text-sm leading-7 text-ink-600 sm:text-base sm:leading-8">
                   Success in an examination is built through understanding,
                   consistency and practice. Whether you are preparing for
                   O/L 2027 or O/L 2028, every step matters.
                   <span className="home-si-inline mt-2 block font-medium text-ink-700">
                     විභාගයක සාර්ථකත්වය ලැබෙන්නේ කරුණු හොඳින් තේරුම් ගැනීමෙන්,
                     නිරන්තරයෙන් ඉගෙනීමෙන් සහ පුහුණුවීමෙන්. ඔබ 2027 හෝ
                     2028 O/L විභාගයට සූදානම් වන අයෙකු වුවත් අද සිටම ආරම්භ කරන්න.
                   </span>
                 </p>

                 <div className="mt-8 space-y-5">
                   {[
                     {
                       icon: Clock,
                       title: 'Learn at Your Own Pace',
                       siTitle: 'ඔබට පහසු වේගයෙන් ඉගෙන ගන්න',
                       description:
                         'Use recorded lessons to revise important topics.',
                       siDescription:
                         'පටිගත කළ පාඩම් නැවත නරඹා වැදගත් කරුණු මතක් කරගන්න.',
                     },
                     {
                       icon: Target,
                       title: 'Focus on Understanding',
                       siTitle: 'තේරුම් ගැනීමට අවධානය දෙන්න',
                       description:
                         'Build knowledge instead of simply memorising.',
                       siDescription:
                         'කටපාඩම් කිරීම වෙනුවට කරුණු හොඳින් අවබෝධ කරගන්න.',
                     },
                     {
                       icon: Trophy,
                       title: 'Practise Regularly',
                       siTitle: 'නිරන්තරයෙන් පුහුණු වන්න',
                       description:
                         'Improve your understanding through question practice.',
                       siDescription:
                         'ප්‍රශ්නවලට පිළිතුරු ලිවීමෙන් ඔබේ හැකියාව වර්ධනය කරගන්න.',
                     },
                   ].map((item) => {
                     const Icon = item.icon
                     return (
                       <div key={item.title} className="flex gap-4">
                         <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                           <Icon size={21} />
                         </div>
                         <div className="min-w-0">
                           <h3 className="text-sm font-bold leading-6 text-ink-900 sm:text-base">
                             {item.title}
                             <span className="home-si-small text-violet-700">
                               {item.siTitle}
                             </span>
                           </h3>
                           <p className="mt-1 text-sm leading-6 text-ink-500">
                             {item.description}
                             <span className="home-si-small mt-1 block">
                               {item.siDescription}
                             </span>
                           </p>
                         </div>
                       </div>
                     )
                   })}
                 </div>
               </div>

               <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-800 via-violet-700 to-indigo-700 p-7 text-white shadow-[0_20px_55px_rgba(109,40,217,0.20)] sm:p-10">
                 <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[35px] border-white/10" />
                 <div className="absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-blue-400/20 blur-3xl" />

                 <div className="relative">
                   <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                     <GraduationCap size={30} />
                   </div>

                   <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-violet-200">
                     Our O/L Batches
                     <span className="home-si-small mt-1">අපගේ O/L කණ්ඩායම්</span>
                   </p>

                   <div className="mt-5 grid grid-cols-2 gap-3">
                     <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                       <p className="text-2xl font-extrabold sm:text-3xl">2027</p>
                       <p className="mt-1 text-xs font-semibold text-white/80">O/L</p>
                       <p className="home-si-small mt-2 text-white/80">11 ශ්‍රේණිය</p>
                     </div>
                     <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                       <p className="text-2xl font-extrabold sm:text-3xl">2028</p>
                       <p className="mt-1 text-xs font-semibold text-white/80">O/L</p>
                       <p className="home-si-small mt-2 text-white/80">10 ශ්‍රේණිය</p>
                     </div>
                   </div>

                   <p className="mt-5 text-sm leading-7 text-white/85">
                     Choose the class that matches your examination year and
                     take the next step in your Commerce learning journey.
                     <span className="home-si-inline mt-2 block font-medium text-white/90">
                       ඔබේ O/L විභාග වර්ෂයට ගැළපෙන පන්තිය තෝරාගෙන
                       Commerce ඉගෙනුම් ගමනේ ඊළඟ පියවර තබන්න.
                     </span>
                   </p>

                   <div className="mt-8 flex flex-wrap gap-3">
                     <Link
                       to="/courses"
                       className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-50"
                     >
                       View Classes
                       <span className="home-si-small">පන්ති බලන්න</span>
                       <ArrowRight size={17} />
                     </Link>
                   </div>
                 </div>
               </div>
             </div>
           </div>
         </section>

         {/* TEACHER PROFILE */}

         <section className="container-page section-pad">
           <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
             <div className="relative mx-auto w-full max-w-[470px]">
               <div className="absolute -left-5 -top-5 h-28 w-28 rounded-3xl bg-violet-100" />
               <div className="absolute -bottom-5 -right-5 h-32 w-32 rounded-full bg-blue-100" />

               <div className="relative overflow-hidden rounded-[28px] bg-violet-50 shadow-[0_18px_50px_rgba(30,41,59,0.10)]">
                 <img
                   src="/images/manusha-1.png"
                   alt="Manusha Gamage"
                   loading="lazy"
                   className="aspect-[4/5] w-full object-cover object-center"
                 />

                 <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent p-6 sm:p-7">
                   <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/80">
                     Your Commerce Teacher
                     <span className="home-si-small mt-1">ඔබේ Commerce ගුරුවරයා</span>
                   </p>
                   <h3 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                     Manusha Gamage
                   </h3>
                   <p className="mt-1 text-sm text-white/85">
                     Business & Accounting Studies
                   </p>
                 </div>
               </div>
             </div>

             <div>
               <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 sm:text-xs">
                 Meet Your Teacher
                 <span className="home-si-small mt-1">ඔබේ ගුරුවරයා හඳුනාගනිමු</span>
               </p>

               <h2 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-ink-900 sm:text-3xl lg:text-4xl">
                 Learn from Someone Who Understands Commerce.
                 <span className="home-si text-violet-600">
                   Commerce විෂය සරලව ඉගෙන ගනිමු.
                 </span>
               </h2>

               <p className="mt-5 text-sm leading-7 text-ink-600 sm:text-base sm:leading-8">
                 Manusha Gamage is committed to helping students understand
                 Business and Accounting Studies through clear explanations,
                 practical knowledge and a student-focused teaching approach.
                 <span className="home-si-inline mt-2 block font-medium text-ink-700">
                   ව්‍යාපාර හා ගිණුම්කරණ අධ්‍යයනය විෂය කරුණු පැහැදිලිව
                   අවබෝධ කරගැනීමට සිසුන්ට මඟපෙන්වීම මෙහි අරමුණයි.
                 </span>
               </p>

               <div className="mt-8 space-y-5">
                 <div className="flex gap-4">
                   <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                     <GraduationCap size={22} />
                   </div>
                   <div className="min-w-0">
                     <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                       Academic Qualification | අධ්‍යාපන සුදුසුකම්
                     </p>
                     <h3 className="mt-1 font-bold text-ink-900">
                       B.B.Mgt (Hons)
                     </h3>
                     <p className="mt-1 text-sm leading-6 text-ink-500">
                       Auditing and Forensic Accounting, University of Kelaniya
                     </p>
                   </div>
                 </div>

                 <div className="flex gap-4">
                   <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                     <BookOpen size={21} />
                   </div>
                   <div className="min-w-0">
                     <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                       Professional Studies | වෘත්තීය අධ්‍යයන
                     </p>
                     <h3 className="mt-1 font-bold text-ink-900">
                       CA Sri Lanka
                     </h3>
                     <p className="mt-1 text-sm text-ink-500">
                       Reading Corporate Level
                     </p>
                   </div>
                 </div>

                 <div className="flex gap-4">
                   <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                     <Landmark size={21} />
                   </div>
                   <div className="min-w-0">
                     <p className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                       Professional Experience | වෘත්තීය පළපුරුද්ද
                     </p>
                     <h3 className="mt-1 font-bold text-ink-900">
                       Audit & Banking
                     </h3>
                     <p className="mt-1 text-sm leading-6 text-ink-500">
                       Experience at KPMG Sri Lanka and as an executive officer
                       at a commercial bank in Sri Lanka.
                     </p>
                   </div>
                 </div>
               </div>

               <Link
                 to="/about"
                 className="mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-700"
               >
                 More About Manusha
                 <span className="home-si-small">තවත් විස්තර</span>
                 <ArrowRight size={17} />
               </Link>
             </div>
           </div>
         </section>

         {/* PAYMENT INFORMATION */}

         <section className="border-y border-violet-100 bg-[#FAF9FF]">
           <div className="container-page section-pad">
             <div className="grid items-center gap-10 lg:grid-cols-2">
               <div>
                 <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-600 sm:text-xs">
                   Simple & Convenient
                   <span className="home-si-small mt-1">පහසු ලියාපදිංචි ක්‍රියාවලියක්</span>
                 </p>

                 <h2 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-ink-900 sm:text-3xl lg:text-4xl">
                   Start Learning in a Few Simple Steps.
                   <span className="home-si text-violet-600">
                     සරල පියවර කිහිපයකින් ඉගෙනීම අරඹන්න.
                   </span>
                 </h2>

                 <p className="mt-5 max-w-lg text-sm leading-7 text-ink-600 sm:text-base sm:leading-8">
                   Register as a student, select your preferred course and
                   submit your monthly payment details for approval. Once
                   approved, you can access the relevant learning materials.
                   <span className="home-si-inline mt-2 block font-medium text-ink-700">
                     ශිෂ්‍යයෙකු ලෙස ලියාපදිංචි වී ඔබ කැමති පන්තිය තෝරාගෙන
                     මාසික ගෙවීම් විස්තර ඉදිරිපත් කරන්න. අනුමැතිය ලැබුණු
                     පසු අදාළ ඉගෙනුම් ද්‍රව්‍ය වෙත පිවිසිය හැකිය.
                   </span>
                 </p>
                 <Link
                   to="/courses"
                   className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-violet-700 hover:text-violet-900"
                 >
                   Explore Course Fees
                   <span className="home-si-small">පන්ති ගාස්තු බලන්න</span>
                   <ArrowRight size={17} />
                 </Link>
               </div>

               <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-[0_12px_40px_rgba(30,41,59,0.05)] sm:p-8">
                 <div className="flex items-center gap-4">
                   <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                     <CalendarCheck size={26} />
                   </div>
                   <div>
                     <h3 className="text-lg font-bold text-ink-900">
                       Monthly Course Payments
                     </h3>
                     <p className="home-si-small mt-1 text-ink-500">
                       මාසික පන්ති ගෙවීම්
                     </p>
                   </div>
                 </div>

                 <div className="mt-8 space-y-5">
                   {[
                     {
                       en: 'Register using your mobile number.',
                       si: 'ඔබගේ දුරකථන අංකය භාවිතයෙන් ලියාපදිංචි වන්න.',
                     },
                     {
                       en: 'Submit your payment receipt through WhatsApp.',
                       si: 'ගෙවීම් රිසිට්පත WhatsApp හරහා යොමු කරන්න.',
                     },
                     {
                       en: 'Wait for admin payment verification.',
                       si: 'ගෙවීම පරීක්ෂා කර අනුමත කරන තෙක් රැඳී සිටින්න.',
                     },
                     {
                       en: 'Access lessons after approval.',
                       si: 'අනුමැතිය ලැබුණු පසු පාඩම් වෙත පිවිසෙන්න.',
                     },
                   ].map((step, index) => (
                     <div key={step.en} className="flex items-start gap-4">
                       <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-50 text-sm font-bold text-violet-700">
                         {index + 1}
                       </div>
                       <div className="min-w-0 flex-1 border-b border-ink-100 pb-5">
                         <p className="text-sm font-medium leading-6 text-ink-700">
                           {step.en}
                         </p>
                         <p className="home-si-small mt-1 text-ink-500">
                           {step.si}
                         </p>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
             </div>
           </div>
         </section>

         {/* FINAL CTA */}

         <section className="container-page pb-16 pt-14 sm:pb-20">
           <div className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-r from-violet-800 via-violet-700 to-indigo-700 px-6 py-10 text-white shadow-[0_20px_55px_rgba(109,40,217,0.20)] sm:px-12 sm:py-16">
             <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border-[45px] border-white/10" />
             <div className="pointer-events-none absolute -bottom-36 -left-20 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />

             <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
               <div className="max-w-2xl">
                 <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white">
                   <Sparkles size={14} className="shrink-0" />
                   Commerce with Manusha
                   <span className="home-si-small">2027 සහ 2028 O/L කණ්ඩායම්</span>
                 </div>

                 <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                   Ready to Begin?
                   <span className="home-si text-violet-200">
                     ඔබේ O/L ගමනට අදම සූදානම් වෙමු!
                   </span>
                 </h2>

                 <p className="mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
                   Take the first step towards a stronger understanding of
                   Business and Accounting Studies. Join the class that matches
                   your O/L examination year.
                   <span className="home-si-inline mt-2 block font-medium text-white/90">
                     ව්‍යාපාර හා ගිණුම්කරණ අධ්‍යයනය විෂය හොඳින් ඉගෙන ගැනීමට
                     අදම පළමු පියවර තබන්න. ඔබේ O/L වර්ෂයට ගැළපෙන පන්තිය
                     තෝරාගෙන අප සමඟ එක්වන්න.
                   </span>
                 </p>

                 <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                   <Link
                     to="/register"
                     className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-violet-700 transition hover:-translate-y-0.5 hover:bg-violet-50"
                   >
                     Register Now
                     <span className="home-si-small">ලියාපදිංචි වන්න</span>
                     <ArrowRight size={17} />
                   </Link>

                   <Link
                     to="/contact"
                     className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                   >
                     Contact Us
                     <span className="home-si-small">අප හා සම්බන්ධ වන්න</span>
                     <MessageCircle size={17} />
                   </Link>
                 </div>
               </div>

               <div className="hidden h-48 w-48 items-center justify-center rounded-full border border-white/20 bg-white/10 lg:flex">
                 <div className="flex h-32 w-32 items-center justify-center rounded-full bg-white/15">
                   <GraduationCap size={70} strokeWidth={1.2} />
                 </div>
               </div>
             </div>
           </div>
         </section>

         {/* SOCIAL MEDIA */}

         <section className="border-t border-violet-100 bg-white">
           <div className="container-page py-14 sm:py-16">
             <SectionHeading
               eyebrow="Stay Connected | අප සමඟ සම්බන්ධ වී සිටින්න"
               title="Follow Our Journey"
               description="Follow Commerce with Manusha for lesson updates, exam tips and class announcements. පාඩම් පිළිබඳ යාවත්කාලීන තොරතුරු, විභාග උපදෙස් සහ පන්ති නිවේදන ලබාගැනීමට අපගේ සමාජ මාධ්‍ය පිටු සමඟ එක්වන්න."
             />

             <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
               {SITE_SOCIAL_LINKS.map((link) => (
                 <a
                   key={link.id}
                   href={link.url}
                   target="_blank"
                   rel="noopener noreferrer"
                   aria-label={`${link.name} — ${link.handle}`}
                   className="group flex min-w-0 items-center gap-3 rounded-2xl border border-ink-200 bg-white p-4 shadow-[0_4px_18px_rgba(30,41,59,0.04)] transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-[0_12px_30px_rgba(109,40,217,0.10)]"
                 >
                   <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${SOCIAL_TONES[link.id]}`}>
                     <SocialIcon id={link.id} />
                   </div>

                   <div className="min-w-0 flex-1">
                     <p className="text-sm font-bold text-ink-900">
                       {link.name}
                     </p>
                     <p className="truncate text-xs text-ink-500">
                       {link.handle}
                     </p>
                   </div>

                   <ArrowUpRight
                     size={17}
                     className="shrink-0 text-ink-300 transition group-hover:text-violet-600"
                   />
                 </a>
               ))}
             </div>
           </div>
         </section>
       </main>
     )
}
