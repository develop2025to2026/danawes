
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  FileText,
  LockKeyhole,
  UserCheck,
  CreditCard,
  BookOpen,
  Video,
  ClipboardCheck,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react'

const privacySections = [
  {
    icon: LockKeyhole,
    title: 'Information we collect',
    content: (
      <p>
        During registration we collect your full name, phone number, school name, address and the year
        you sit the O/L examination. During normal use we record course enrollments, monthly payment
        records (including statuses and review notes), submissions you upload, and the feedback you
        receive.
      </p>
    ),
  },
  {
    icon: UserCheck,
    title: 'How your information is used',
    content: (
      <p>
        Your information is used to: verify your identity at sign-in, manage course access and monthly
        payments, return your marked papers to you, and contact you about classes you are enrolled in.
        Passwords are stored by Supabase using industry-standard hashing and are never readable by any
        staff member.
      </p>
    ),
  },
  {
    icon: ShieldCheck,
    title: 'What stays private',
    content: (
      <p>
        Your submissions and payment records are visible only to you and the teacher/administrator.
        Students can never see other students&apos; records. Uploaded submissions are stored in a private
        storage bucket and shared only as short-lived, signed links.
      </p>
    ),
  },
  {
    icon: FileText,
    title: 'Third parties',
    content: (
      <p>
        The platform uses Supabase (database, authentication and storage — Supabase Ireland/hosting by
        AWS) and YouTube for embedded lesson videos. Payments are made directly by bank transfer; the
        platform does not process cards or store bank details. WhatsApp contact happens entirely
        outside this platform.
      </p>
    ),
  },
  {
    icon: UserCheck,
    title: 'Your rights',
    content: (
      <p>
        You may request a correction to your profile details or deletion of your account by contacting
        the teacher through the Contact page. Deleting your account removes the linked student record.
      </p>
    ),
  },
]

const termsSections = [
  {
    icon: UserCheck,
    title: 'Account and approval',
    content: (
      <p>
        Registration creates a pending account. Access begins only after the teacher approves your
        registration and approves each course enrollment you request. The teacher may remove access for
        non-payment or misuse.
      </p>
    ),
  },
  {
    icon: CreditCard,
    title: 'Monthly payments and content access',
    content: (
      <p>
        Each course carries a fixed monthly fee with a payment deadline announced in the portal. Access
        to recorded lessons, live classes and assignments for a specific course and month is granted
        only after the payment for that exact course and month has been verified by the teacher.
        Payments for one course or month do not unlock any other course or month. Receipts are sent by
        WhatsApp and marked in the portal; verification is completed by the teacher.
      </p>
    ),
  },
  {
    icon: BookOpen,
    title: 'Copyright and recording',
    content: (
      <p>
        Lessons, papers and materials are for your personal study only. Downloading, re-uploading,
        screen-recording or sharing content outside the portal is prohibited and may lead to removal of
        access without refund.
      </p>
    ),
  },
  {
    icon: Video,
    title: 'Live classes',
    content: (
      <p>
        Live class links are accessible only during the published access window for authorized,
        paid-up students. Classroom recording may be restricted; instructions in class must be followed.
      </p>
    ),
  },
  {
    icon: ClipboardCheck,
    title: 'Submissions and feedback',
    content: (
      <p>
        Papers must be your own work. Files up to 10 MB in PDF, PNG or JPEG format are accepted. The
        teacher reviews submissions and provides marks and feedback in the portal.
      </p>
    ),
  },
  {
    icon: RefreshCw,
    title: 'Changes',
    content: (
      <p>
        Fees, deadlines and schedules may be updated from time to time and announced in the student
        portal. Continued use of the platform after an update means acceptance of the changed terms.
      </p>
    ),
  },
]

function PolicyLayout({
  type,
  title,
  description,
  sections,
}: {
  type: 'privacy' | 'terms'
  title: string
  description: string
  sections: {
    icon: React.ElementType
    title: string
    content: React.ReactNode
  }[]
}) {
  const isPrivacy = type === 'privacy'

  return (
    <main className="relative min-h-screen overflow-hidden bg-surface pb-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-gradient-to-br from-violet-100/80 via-indigo-50/60 to-transparent" />
      <div className="pointer-events-none absolute -right-32 top-20 h-80 w-80 rounded-full bg-violet-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 top-64 h-72 w-72 rounded-full bg-indigo-200/20 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 pt-12 sm:px-6 sm:pt-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-violet-200/70 bg-white/80 px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm transition hover:border-violet-300 hover:bg-white"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="mx-auto mt-10 max-w-3xl text-center sm:mt-14">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-700 shadow-sm">
            {isPrivacy ? <ShieldCheck size={15} /> : <FileText size={15} />}
            {isPrivacy ? 'Your privacy matters' : 'Platform guidelines'}
          </div>

          <h1 className="mt-6 text-4xl font-black tracking-tight text-ink-900 sm:text-5xl">
            {title.split(' ').slice(0, -1).join(' ')}{' '}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              {title.split(' ').slice(-1)}
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-ink-500 sm:text-base">
            {description}
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-violet-50 px-4 py-2 text-xs font-semibold text-violet-700">
            <CheckCircle2 size={15} />
            Version: 1.0 · Applies to the Learn with Manusha platform
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-3xl">
          <div className="mb-6 flex items-center justify-between gap-3">
            <p className="text-sm font-bold text-ink-800">
              {isPrivacy ? 'Privacy information' : 'Terms and conditions'}
            </p>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink-500 shadow-sm">
              {sections.length} sections
            </span>
          </div>

          <div className="space-y-4">
            {sections.map((section, index) => {
              const Icon = section.icon

              return (
                <section
                  key={section.title}
                  className="group rounded-3xl border border-violet-100/80 bg-white p-5 shadow-[0_8px_30px_rgba(76,29,149,0.045)] transition duration-300 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-[0_16px_40px_rgba(76,29,149,0.09)] sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700 transition group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white">
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-violet-500">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <h2 className="text-base font-bold tracking-tight text-ink-900 sm:text-lg">
                          {isPrivacy ? section.title : `${index + 1}. ${section.title}`}
                        </h2>
                      </div>

                      <div className="mt-3 text-sm leading-7 text-ink-600 sm:text-[15px]">
                        {section.content}
                      </div>
                    </div>
                  </div>
                </section>
              )
            })}
          </div>

          <div className="mt-8 rounded-3xl bg-gradient-to-br from-violet-700 via-violet-700 to-indigo-700 p-6 text-white shadow-xl shadow-violet-200/50 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-violet-200">
                  <MessageCircleIcon />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Need help?
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-bold">
                  Have questions about our {isPrivacy ? 'privacy policy' : 'terms'}?
                </h3>
                <p className="mt-2 text-sm leading-6 text-violet-100">
                  Contact us through the Contact page for further assistance.
                </p>
              </div>

              <Link
                to="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-violet-700 shadow-lg transition hover:bg-violet-50"
              >
                Contact Us
                <ArrowLeft className="rotate-180" size={16} />
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-10 text-center text-xs text-ink-400">
          Learn with Manusha · {isPrivacy ? 'Privacy Policy' : 'Terms of Use'} · Version 1.0
        </p>
      </div>
    </main>
  )
}

function MessageCircleIcon() {
  return <span className="text-lg">✦</span>
}

export function Privacy() {
  return (
    <PolicyLayout
      type="privacy"
      title="Privacy Policy"
      description="We respect your privacy and are committed to keeping your personal information safe while you learn with us."
      sections={privacySections}
    />
  )
}

export function Terms() {
  return (
    <PolicyLayout
      type="terms"
      title="Terms of Use"
      description="Please read these terms carefully to understand the rules and responsibilities when using the Learn with Manusha platform."
      sections={termsSections}
    />
  )
}