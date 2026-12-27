
import { ensureConfigured, supabase } from '../supabase'
import { normalizePhone } from '../identity'
import { applySettingsFallbacks, siteSettingsFallback } from '../site-config'
import type {
  Announcement,
  AppSettings,
  Assignment,
  Course,
  Enrollment,
  LiveClass,
  Lesson,
  Payment,
  Profile,
  QuestionPaper,
  Student,
  Submission,
  Tute,
} from '../types'

export interface LessonPlaybackResult {
  allowed: boolean
  video_url: string | null
  views_used: number
  views_remaining: number | null
  view_limit: number | null
  message: string
}

/** Student-facing data operations. All row filtering is enforced by RLS. */
export const studentApi = {
  /**
   * Register a student account. Educational details travel in signup metadata;
   * a server-side trigger (handle_new_user) creates profile + students rows
   * so accounts remain consistent even when email confirmation is enabled.
   */
  async register(input: {
    fullName: string
    phone: string
    school: string
    address: string
    gradeLabel: string
    olSittingYear: number
    password: string
  }): Promise<{ needsEmailConfirmation: boolean }> {
    ensureConfigured()
    const phone = normalizePhone(input.phone)
    if (!phone) throw new Error('Enter a valid Sri Lankan phone number, e.g. 0771234567 or +94771234567.')
    if (input.password.length < 8) throw new Error('Password must be at least 8 characters.')

    const { data, error } = await supabase.auth.signUp({
      email: phone.identityEmail,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          phone: phone.e164,
          school: input.school.trim(),
          address: input.address.trim(),
          grade_label: input.gradeLabel.trim(),
          ol_sitting_year: input.olSittingYear,
        },
      },
    })

    if (error) {
      if (error.message.includes('already registered')) {
        throw new Error('This phone number is already registered. Please log in or contact the teacher.')
      }
      throw new Error(error.message)
    }

    // Double-check the student row exists (e.g. older installs without the trigger).
    if (data.user) {
      const { data: existing } = await supabase
        .from('students')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle()

      if (!existing && data.session) {
        await supabase.from('students').insert({
          user_id: data.user.id,
          phone: phone.e164,
          school: input.school.trim(),
          address: input.address.trim(),
          grade_label: input.gradeLabel.trim(),
          ol_sitting_year: input.olSittingYear,
        })
      }
    }

    // Confirmations OFF -> immediate session. ON -> we tell the user to verify.
    return { needsEmailConfirmation: !data.session }
  },

  /** Sign in with a phone number (normalized) + password. */
  async loginWithPhone(phoneInput: string, password: string): Promise<void> {
    ensureConfigured()
    const phone = normalizePhone(phoneInput)

    if (!phone) {
      throw new Error('Enter a valid Sri Lankan phone number, e.g. 0771234567 or +94771234567.')
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: phone.identityEmail,
      password,
    })

    if (error) {
      throw new Error(
        error.message.includes('Invalid login')
          ? 'Incorrect phone number or password.'
          : error.message
      )
    }
  },

  async loginWithEmail(email: string, password: string): Promise<void> {
    ensureConfigured()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error('Incorrect email or password.')
  },

  async getMyStudent(): Promise<Student | null> {
    ensureConfigured()
    const { data, error } = await supabase.from('students').select('*').maybeSingle()
    if (error) throw new Error(error.message)
    return (data as Student) ?? null
  },

  async getMyProfile(): Promise<Profile | null> {
    ensureConfigured()
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .single()

    if (error) throw new Error(error.message)
    return (data as Profile) ?? null
  },

  async updateMyText(
    school: string,
    address: string,
    olSittingYear: number
  ): Promise<void> {
    ensureConfigured()

    const { error } = await supabase
      .from('students')
      .update({
        school: school.trim(),
        address: address.trim(),
        ol_sitting_year: olSittingYear,
      })
      .eq('user_id', (await supabase.auth.getUser()).data.user?.id ?? '')

    if (error) throw new Error(error.message)
  },

  // ------------------------------------------------------------------
  // Courses / enrollments
  // ------------------------------------------------------------------
  async listCourses(): Promise<Course[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: true })

    if (error) throw new Error(error.message)
    return (data ?? []) as Course[]
  },

  async myEnrollments(): Promise<Enrollment[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('enrollments')
      .select('user_id, course_id, status, approved_at, courses ( id, title, description, grade_label, monthly_fee_lkr, cover_url, is_active, created_at )')
      .eq('status', 'active')
      .order('approved_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as Enrollment[]
  },

  // NOTE: students no longer submit enrollment requests. The workflow is:
  // pay the bank → send the receipt via WhatsApp → the administrator
  // approves the payment, which establishes the enrollment server-side
  // (review_payment RPC). enrollment_requests remains admin-side history only.

  // ------------------------------------------------------------------
  // Payments
  // ------------------------------------------------------------------
  async myPayments(): Promise<Payment[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('payments')
      .select('*, courses ( title, monthly_fee_lkr )')
      .order('billing_period', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as Payment[]
  },

  /** "Mark as sent" -> creates the awaiting-verification record for this month. */
  async markPaymentSent(
    courseId: string,
    year: number,
    month: number,
    referenceNote: string
  ): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.from('payments').insert({
      course_id: courseId,
      billing_year: year,
      billing_month: month,
      amount: 0,
      reference_note: referenceNote.trim() || null,
      user_id: (await supabase.auth.getUser()).data.user?.id ?? '',
    })

    if (error) {
      if (error.code === '23505' || error.message.includes('duplicate key')) {
        throw new Error('A payment record for this course and month already exists.')
      }
      throw new Error(error.message)
    }
  },

  // ------------------------------------------------------------------
  // Lessons / live classes
  // ------------------------------------------------------------------

  /**
   * Get authorized lesson metadata.
   *
   * IMPORTANT:
   * video_url is intentionally excluded.
   * Students receive the actual video URL only after the playback RPC
   * authorizes the individual recording.
   */
  async myLessons(): Promise<Lesson[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('lessons')
      .select(`
        id,
        course_id,
        title,
        description,
        billing_year,
        billing_month,
        billing_period,
        is_active,
        created_at,
        updated_at,
        view_limit,
        courses ( title )
      `)
      .order('billing_period', { ascending: false })
      .order('created_at', { ascending: true })

    if (error) throw new Error(error.message)

    return (data ?? []) as unknown as Lesson[]
  },

  /**
   * Request permission to play a recording.
   *
   * The Supabase RPC checks:
   * - Authenticated user
   * - Lesson availability
   * - Course and billing access
   * - Per-student view limit
   *
   * Every successful student playback request consumes one view.
   * Admin playback does not consume student views.
   */
  async getLessonPlayback(
    lessonId: string
  ): Promise<LessonPlaybackResult> {
    ensureConfigured()

    if (!lessonId) {
      throw new Error('Recording ID is required.')
    }

    const { data, error } = await supabase.rpc(
      'get_lesson_playback',
      {
        p_lesson_id: lessonId,
      }
    )

    if (error) {
      throw new Error(error.message)
    }

    const result = Array.isArray(data) ? data[0] : data

    if (!result) {
      throw new Error('Playback authorization failed.')
    }

    return result as LessonPlaybackResult
  },

  async myLiveClasses(): Promise<LiveClass[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('live_classes')
      .select('*, courses ( title )')
      .order('scheduled_start', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as LiveClass[]
  },

  /** Meeting link is resolved server-side (authorization + join window). */
  async getLiveJoinLink(classId: string): Promise<string | null> {
    ensureConfigured()

    const { data, error } = await supabase.rpc(
      'get_live_join_link',
      { p_class_id: classId }
    )

    if (error) throw new Error(error.message)
    return (data as string | null) ?? null
  },

  // ------------------------------------------------------------------
  // Assignments + submissions
  // ------------------------------------------------------------------
  async myAssignments(): Promise<Assignment[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('assignments')
      .select('*, courses ( title )')
      .order('billing_period', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as Assignment[]
  },

  async mySubmissions(): Promise<Submission[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('submissions')
      .select('*, assignments ( id, title, max_marks, deadline )')
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as Submission[]
  },

  async submitPaper(input: {
    assignmentId: string
    file: File
    note: string
  }): Promise<void> {
    ensureConfigured()

    const user = (await supabase.auth.getUser()).data.user
    if (!user) throw new Error('Your session has expired. Please log in again.')

    const isPdf =
      input.file.type === 'application/pdf' ||
      input.file.name.toLowerCase().endsWith('.pdf')

    const isImage =
      input.file.type.startsWith('image/') ||
      /\.(png|jpe?g)$/i.test(input.file.name)

    if (!isPdf && !isImage) {
      throw new Error('Only PDF, PNG or JPG files are accepted.')
    }

    if (input.file.size > 10 * 1024 * 1024) {
      throw new Error('File is too large (max 10 MB).')
    }

    const ext = isPdf
      ? 'pdf'
      : (input.file.name.split('.').pop() ?? 'png').toLowerCase()

    const path = `${user.id}/${input.assignmentId}/${Date.now()}.${ext}`

    const { error: upErr } = await supabase.storage
      .from('submissions')
      .upload(path, input.file, { upsert: false })

    if (upErr) {
      throw new Error(
        upErr.message.includes('first row of RLS') ||
        upErr.message.includes('row-level security')
          ? 'Upload was rejected by storage policy. Make sure migrations 0003 were applied.'
          : upErr.message
      )
    }

    const { error: insErr } = await supabase.from('submissions').insert({
      assignment_id: input.assignmentId,
      user_id: user.id,
      storage_path: path,
      note: input.note.trim() || null,
    })

    if (insErr) {
      if (insErr.code === '23505' || insErr.message.includes('duplicate key')) {
        throw new Error('You already submitted this assignment.')
      }
      throw new Error(insErr.message)
    }
  },

  async resubmitPaper(
    subId: string,
    file: File | null,
    note: string | null
  ): Promise<void> {
    ensureConfigured()

    const user = (await supabase.auth.getUser()).data.user
    if (!user) throw new Error('Your session has expired. Please log in again.')

    const { data: existing } = await supabase
      .from('submissions')
      .select('id, user_id, status, assignment_id')
      .eq('id', subId)
      .maybeSingle()

    const row = existing as {
      id: string
      user_id: string
      status: string
      assignment_id: string
    } | null

    if (!row || row.user_id !== user.id) {
      throw new Error('Submission not found.')
    }

    if (row.status !== 'pending') {
      throw new Error('This submission has already been reviewed.')
    }

    const updates: Record<string, unknown> = {
      note: note ?? null,
    }

    if (file) {
      const isPdf =
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf')

      const isImage =
        file.type.startsWith('image/') ||
        /\.(png|jpe?g)$/i.test(file.name)

      if (!isPdf && !isImage) {
        throw new Error('Only PDF, PNG or JPG files are accepted.')
      }

      if (file.size > 10 * 1024 * 1024) {
        throw new Error('File is too large (max 10 MB).')
      }

      const ext = isPdf
        ? 'pdf'
        : (file.name.split('.').pop() ?? 'png').toLowerCase()

      const path = `${user.id}/${row.assignment_id}/${Date.now()}.${ext}`

      const { error: upErr } = await supabase.storage
        .from('submissions')
        .upload(path, file, { upsert: false })

      if (upErr) throw new Error(upErr.message)

      updates.storage_path = path
    }

    const { error } = await supabase
      .from('submissions')
      .update(updates)
      .eq('id', subId)

    if (error) throw new Error(error.message)
  },

  // ------------------------------------------------------------------
  // Announcements + settings for help page
  // ------------------------------------------------------------------

  /** Short-lived signed URL for the student's own submission file. */
  async getMySubmissionFileUrl(path: string): Promise<string> {
    ensureConfigured()

    if (
      !path.startsWith(
        `${(await supabase.auth.getUser()).data.user?.id ?? ''}/`
      )
    ) {
      throw new Error('You can only view your own submission files.')
    }

    const { data, error } = await supabase.storage
      .from('submissions')
      .createSignedUrl(path, 120)

    if (error) throw new Error(error.message)
    return data.signedUrl
  },

  async myAnnouncements(): Promise<Announcement[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('announcements')
      .select('*, courses ( title )')
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as Announcement[]
  },

  // ------------------------------------------------------------------
  // Question papers + tutes
  // ------------------------------------------------------------------
  async myQuestionPapers(): Promise<QuestionPaper[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('question_papers')
      .select('*, courses ( title )')
      .order('paper_year', { ascending: false })
      .order('title', { ascending: true })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as QuestionPaper[]
  },

  async myTutes(): Promise<Tute[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('tutes')
      .select('*, courses ( title )')
      .order('topic_no', { ascending: true })
      .order('title', { ascending: true })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as Tute[]
  },

  // ------------------------------------------------------------------
  // App settings
  // ------------------------------------------------------------------
  async getSettings(): Promise<AppSettings> {
    ensureConfigured()

    try {
      const { data, error } = await supabase
        .from('app_settings')
        .select('*')
        .eq('id', 1)
        .single()

      if (error) throw new Error(error.message)

      return applySettingsFallbacks(data as Partial<AppSettings>)
    } catch {
      // Same guarantee as the public site: WhatsApp contact details always
      // render, falling back to the code-defined site facts.
      return siteSettingsFallback()
    }
  },
}
