/**
 * Domain types for the "Learn with Manusha" LMS.
 * These mirror the SQL schema in supabase/migrations.
 */

// Sizes come back as strings from PostgREST for numeric columns.
export function toNum(v: string | number | null | undefined): number {
  if (v === null || v === undefined) return 0
  return typeof v === 'number' ? v : Number(v)
}

export type RegistrationStatus = 'pending' | 'approved' | 'rejected'
export type RequestStatus = 'pending' | 'approved' | 'rejected'
export type PaymentStatus = 'pending' | 'approved' | 'rejected'
export type SubmissionStatus = 'pending' | 'reviewed' | 'rejected'

export interface Profile {
  id: string
  full_name: string
  email: string | null
  role: 'student' | 'admin'
}

export interface Student {
  user_id: string
  phone: string
  school: string
  address: string
  ol_sitting_year: number
  /** Registration grade (0011); optional so older rows/installs still type-check. */
  grade_label?: string
  status: RegistrationStatus
  review_note: string | null
  reviewed_at: string | null
  created_at: string
  profiles?: Pick<Profile, 'full_name' | 'email'> | never
}

export interface Course {
  id: string
  title: string
  description: string
  grade_label: string
  monthly_fee_lkr: string | number
  cover_url: string | null
  is_active: boolean
  created_at: string
}

export interface EnrollmentRequest {
  id: string
  user_id: string
  course_id: string
  note: string | null
  status: RequestStatus
  review_note: string | null
  reviewed_at?: string | null
  created_at: string
  students?: { profiles?: { full_name: string } | null | undefined; phone?: string | undefined } | null
  courses?: { title: string; grade_label: string } | null
}

export interface Enrollment {
  user_id: string
  course_id: string
  status: 'active' | 'removed'
  approved_at: string
  students?: { profiles?: { full_name: string } | null | undefined; phone?: string | undefined } | null
  courses?: {
    title: string
    grade_label?: string
    description?: string
    monthly_fee_lkr?: string | number
    cover_url?: string | null
  } | null
}

export interface Payment {
  id: string
  user_id: string
  course_id: string
  billing_year: number
  billing_month: number
  billing_period: string
  amount: string | number
  status: PaymentStatus
  reference_note: string | null
  reviewed_at: string | null
  rejection_reason: string | null
  created_at: string
  students?: { user_id: string; profiles?: { full_name: string } | null; phone: string } | null
  courses?: { title: string; monthly_fee_lkr: string | number } | null
}

export type LessonKind = 'recorded'

export interface Lesson {
  id: string
  course_id: string
  title: string
  description: string | null
  video_url: string
  billing_year: number
  billing_month: number
  billing_period: string
  is_active: boolean
  created_at: string
  courses?: { title: string } | null
  view_limit: number | null
}

export interface LiveClass {
  id: string
  course_id: string
  title: string
  description: string | null
  billing_year: number
  billing_month: number
  billing_period: string
  scheduled_start: string
  scheduled_end: string
  access_minutes_before: number
  is_active: boolean
  is_homework_day?: boolean
  created_at: string
  courses?: { title: string } | null
}

export interface Assignment {
  id: string
  course_id: string
  title: string
  instructions: string
  billing_year: number
  billing_month: number
  billing_period: string
  deadline: string | null
  max_marks: string | number | null
  is_active: boolean
  created_at: string
  courses?: { title: string } | null
}

export interface Submission {
  id: string
  assignment_id: string
  user_id: string
  storage_path: string
  note: string | null
  status: SubmissionStatus
  marks: string | number | null
  feedback: string | null
  reviewed_at: string | null
  created_at: string
  assignments?: Assignment | null
  students?: { profiles?: { full_name: string } | null | undefined; phone?: string | undefined } | null
}

export interface Announcement {
  id: string
  course_id: string | null
  title: string
  body: string
  is_active: boolean
  created_at: string
  courses?: { title: string } | null
}

/** Past/extra exam paper, shared as a Google Drive link (no file storage). */
export interface QuestionPaper {
  id: string
  course_id: string
  title: string
  description: string | null
  grade_label: string | null
  paper_year: number
  drive_url: string
  is_active: boolean
  created_at: string
  courses?: { title: string } | null
}

/** A tute sheet for a lesson/topic, shared as a Google Drive link. */
export interface Tute {
  id: string
  course_id: string
  title: string
  description: string | null
  grade_label: string | null
  topic_no: string
  drive_url: string
  is_active: boolean
  created_at: string
  courses?: { title: string } | null
}

export interface AppSettings {
  id: number
  payment_deadline_day: number
  bank_instructions: string
  /** Structured account details (0008) — shown to students before paying. */
  bank_name: string
  bank_account_name: string
  bank_account_number: string
  bank_branch: string
  whatsapp_number: string
  whatsapp_display: string
  /** Years shown in the registration form's O/L sitting-year dropdown (0011), admin-managed. */
  registration_years: number[] | null
}

export interface AuditLog {
  id: number
  actor: string | null
  action: string
  entity: string
  entity_id: string | null
  details: Record<string, unknown> | null
  created_at: string
}

/** Minimal database shape used to type the Supabase client. */
export type Database = {
  public: {
    Tables: {
      [_ in string]: never
    }
  }
}
