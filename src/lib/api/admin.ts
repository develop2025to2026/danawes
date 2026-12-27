
import { ensureConfigured, supabase } from '../supabase'
import { applySettingsFallbacks } from '../site-config'
import type {
  Announcement,
  AppSettings,
  Assignment,
  AuditLog,
  Course,
  Enrollment,
  EnrollmentRequest,
  LiveClass,
  Lesson,
  Payment,
  QuestionPaper,
  Student,
  Submission,
  Tute,
} from '../types'

export interface Paginated<T> {
  rows: T[]
  count: number
}

const PAGE = 25

function searchIlike(prefixes: string[], term: string): string[] {
  const cleaned = term.trim().replace(/[%,()]/g, '')
  const conds = new Set<string>()
  const match = (v: string) => prefixes.map((c) => `${c}.ilike.*${v}*`)

  for (const c of match(cleaned)) conds.add(c)

  const digits = cleaned.replace(/\D/g, '')
  if (/^0\d{9}$/.test(digits)) {
    for (const c of match('94' + digits.slice(1))) conds.add(c)
  }

  return [...conds]
}

async function fullNameMatchIds(term: string): Promise<string[]> {
  const cleaned = term.trim().replace(/[%,()]/g, '')
  if (!cleaned) return []

  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .ilike('full_name', `%${cleaned}%`)
    .limit(150)

  if (error) return []
  return (data ?? []).map((r) => (r as { id: string }).id)
}

/** Admin/teacher operations. Every write is still governed by RLS server-side. */
export const adminApi = {
  // ------------------------------------------------------------------
  // Students + registrations
  // ------------------------------------------------------------------
  async listStudents(search: string, status: string | 'all', page = 0): Promise<Paginated<Student>> {
    ensureConfigured()

    let q = supabase
      .from('students')
      .select('user_id, phone, school, address, grade_label, ol_sitting_year, status, review_note, reviewed_at, created_at, profiles ( full_name, email )', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(page * PAGE, page * PAGE + PAGE - 1)

    if (status !== 'all') q = q.eq('status', status)

    if (search.trim()) {
      const conds = searchIlike(['phone', 'school'], search)
      const nameIds = await fullNameMatchIds(search)

      if (nameIds.length) conds.push(`user_id.in.(${nameIds.join(',')})`)
      if (conds.length) q = q.or(conds.join(','))
    }

    const { data, error, count } = await q
    if (error) throw new Error(error.message)

    return { rows: (data ?? []) as unknown as Student[], count: count ?? 0 }
  },

  async reviewRegistration(userId: string, approve: boolean, note: string): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.rpc('review_registration', {
      p_user_id: userId,
      p_approve: approve,
      p_note: note.trim() || null,
    })

    if (error) throw new Error(error.message)
  },

  async promoteProfileToAdmin(userId: string): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.rpc('promote_profile_to_admin', {
      p_user_id: userId,
    })

    if (error) throw new Error(error.message)
  },

  // ------------------------------------------------------------------
  // Courses
  // ------------------------------------------------------------------
  async listCourses(): Promise<Course[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: true })

    if (error) throw new Error(error.message)
    return (data ?? []) as Course[]
  },

  async saveCourse(course: Partial<Course> & { id?: string }): Promise<void> {
    ensureConfigured()

    if (course.id) {
      const { error } = await supabase
        .from('courses')
        .update(course)
        .eq('id', course.id)

      if (error) throw new Error(error.message)
    } else {
      const { error } = await supabase.from('courses').insert(course)
      if (error) throw new Error(error.message)
    }
  },

  async deleteCourse(id: string): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.from('courses').delete().eq('id', id)

    if (error) {
      if (error.message.includes('row-level security') || error.message.includes('permission')) {
        throw new Error('Could not delete the course — migrations 0009 grants must be applied (run 0009) and you must be signed in as admin.')
      }

      throw new Error(error.message)
    }
  },

  // ------------------------------------------------------------------
  // Enrollments + requests
  // ------------------------------------------------------------------
  async listRequests(status: string | 'all'): Promise<EnrollmentRequest[]> {
    ensureConfigured()

    let q = supabase
      .from('enrollment_requests')
      .select('id, user_id, course_id, note, status, review_note, created_at, students ( profiles ( full_name ), phone ), courses ( title, grade_label )')
      .order('created_at', { ascending: false })

    if (status !== 'all') q = q.eq('status', status)

    const { data, error } = await q
    if (error) throw new Error(error.message)

    return (data ?? []) as unknown as EnrollmentRequest[]
  },

  async reviewRequest(id: string, approve: boolean, note: string): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.rpc('review_enrollment_request', {
      p_request_id: id,
      p_approve: approve,
      p_note: note.trim() || null,
    })

    if (error) throw new Error(error.message)
  },

  async listEnrollments(status: string | 'all'): Promise<Enrollment[]> {
    ensureConfigured()

    let q = supabase
      .from('enrollments')
      .select('user_id, course_id, status, approved_at, students ( profiles ( full_name ), phone ), courses ( title, grade_label )')
      .order('approved_at', { ascending: false })

    if (status !== 'all') q = q.eq('status', status)

    const { data, error } = await q
    if (error) throw new Error(error.message)

    return (data ?? []) as unknown as Enrollment[]
  },

  async setEnrollmentStatus(userId: string, courseId: string, status: 'active' | 'removed'): Promise<void> {
    ensureConfigured()

    const { error } = await supabase
      .from('enrollments')
      .update({ status })
      .match({ user_id: userId, course_id: courseId })

    if (error) throw new Error(error.message)
  },

  // ------------------------------------------------------------------
  // Payments
  // ------------------------------------------------------------------
  async listPayments(filter: {
    courseId?: string
    period?: string
    status?: string | 'all'
    search?: string
    page?: number
  }): Promise<Paginated<Payment>> {
    ensureConfigured()

    const page = filter.page ?? 0

    let q = supabase
      .from('payments')
      .select('*, students ( user_id, phone, profiles ( full_name ) ), courses ( title, monthly_fee_lkr )', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(page * PAGE, page * PAGE + PAGE - 1)

    if (filter.courseId) q = q.eq('course_id', filter.courseId)

    if (filter.period) {
      const [y, m] = filter.period.split('-')
      q = q.eq('billing_year', Number(y)).eq('billing_month', Number(m))
    }

    if (filter.status && filter.status !== 'all') {
      q = q.eq('status', filter.status)
    }

    if (filter.search?.trim()) {
      const term = filter.search
      const nameIds = await fullNameMatchIds(term)
      const ids = new Set<string>(nameIds)

      const phoneConds = searchIlike(['phone', 'school'], term)

      if (phoneConds.length) {
        const { data: phoneRows, error: phoneError } = await supabase
          .from('students')
          .select('user_id')
          .or(phoneConds.join(','))
          .limit(150)

        if (phoneError) throw new Error(phoneError.message)

        for (const r of (phoneRows ?? []) as Array<{ user_id: string }>) {
          ids.add(r.user_id)
        }
      }

      if (ids.size === 0) return { rows: [], count: 0 }

      q = q.in('user_id', [...ids])
    }

    const { data, error, count } = await q
    if (error) throw new Error(error.message)

    return { rows: (data ?? []) as unknown as Payment[], count: count ?? 0 }
  },

  async reviewPayment(id: string, approve: boolean): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.rpc('review_payment', {
      p_payment_id: id,
      p_approve: approve,
      p_rejection_reason: null,
    })

    if (error) throw new Error(error.message)
  },

  async createPayment(input: {
    userId: string
    courseId: string
    year: number
    month: number
    amount: number
    referenceNote?: string
  }): Promise<string> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('payments')
      .insert({
        user_id: input.userId,
        course_id: input.courseId,
        billing_year: input.year,
        billing_month: input.month,
        amount: input.amount,
        reference_note: input.referenceNote?.trim() || null,
      })
      .select('id')
      .single()

    if (error) {
      if (error.code === '23505' || error.message.includes('duplicate key')) {
        throw new Error('A payment record for this student, course and month already exists.')
      }

      throw new Error(error.message)
    }

    return (data as { id: string }).id
  },

  // ------------------------------------------------------------------
  // Lessons + live classes
  // ------------------------------------------------------------------

  /**
   * Admin recording list.
   * Uses the admin-only RPC because direct SELECT access to lessons.video_url
   * has been restricted by the recording security migration.
   */
  async listLessons(courseId?: string): Promise<Lesson[]> {
    ensureConfigured()

    const { data, error } = await supabase.rpc('admin_list_lessons')

    if (error) throw new Error(error.message)

    const lessons = (data ?? []) as unknown as Lesson[]

    // The RPC returns all lessons. Apply the optional course filter here.
    return courseId
      ? lessons.filter((lesson) => lesson.course_id === courseId)
      : lessons
  },

  /**
   * Save a recording, including its per-student view limit.
   *
   * view_limit:
   * - null = unlimited views
   * - 1 or greater = maximum successful playback starts per student
   *
   * Admin writes still go through the existing RLS policies.
   */
  async saveLesson(lesson: Partial<Lesson> & { id?: string }): Promise<void> {
    ensureConfigured()

    if (lesson.video_url !== undefined) {
      assertHttps(lesson.video_url)
    } else if (!lesson.id) {
      throw new Error('A video URL is required when creating a recording.')
    }

    if (lesson.view_limit !== undefined && lesson.view_limit !== null) {
      if (!Number.isInteger(lesson.view_limit) || lesson.view_limit < 1) {
        throw new Error('View limit must be a whole number greater than zero, or Unlimited.')
      }
    }

    if (lesson.id) {
      const { error } = await supabase
        .from('lessons')
        .update(lesson)
        .eq('id', lesson.id)

      if (error) throw new Error(error.message)
    } else {
      const { error } = await supabase.from('lessons').insert(lesson)

      if (error) throw new Error(error.message)
    }
  },

  async deleteLesson(id: string): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.from('lessons').delete().eq('id', id)

    if (error) throw new Error(error.message)
  },

  async listLiveClasses(courseId?: string): Promise<LiveClass[]> {
    ensureConfigured()

    let q = supabase
      .from('live_classes')
      .select('*, courses ( title )')
      .order('scheduled_start', { ascending: false })

    if (courseId) q = q.eq('course_id', courseId)

    const { data, error } = await q
    if (error) throw new Error(error.message)

    return (data ?? []) as unknown as LiveClass[]
  },

  async saveLiveClass(
    live: Partial<LiveClass> & { id?: string },
    meetingUrl: string,
  ): Promise<void> {
    ensureConfigured()
    assertHttps(meetingUrl)

    let classId = live.id

    if (classId) {
      const { error } = await supabase
        .from('live_classes')
        .update(live)
        .eq('id', classId)

      if (error) throw new Error(error.message)
    } else {
      const { data, error } = await supabase
        .from('live_classes')
        .insert(live)
        .select('id')
        .single()

      if (error) throw new Error(error.message)
      classId = (data as { id: string }).id
    }

    const user = (await supabase.auth.getUser()).data.user?.id

    const { error: linkErr } = await supabase
      .from('live_class_links')
      .upsert(
        {
          class_id: classId,
          meeting_url: meetingUrl,
          updated_by: user,
        },
        { onConflict: 'class_id' },
      )

    if (linkErr) {
      throw new Error(
        linkErr.message.includes('row-level security')
          ? 'Could not save the meeting link — apply migration 0002 (live_class_links policies).'
          : linkErr.message,
      )
    }
  },

  async deleteLiveClass(id: string): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.from('live_classes').delete().eq('id', id)

    if (error) throw new Error(error.message)
  },

  // ------------------------------------------------------------------
  // Homework clearances
  // ------------------------------------------------------------------
  async listHomeworkClearances(courseId: string, year: number, month: number): Promise<string[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('homework_clearances')
      .select('user_id')
      .eq('course_id', courseId)
      .eq('billing_year', year)
      .eq('billing_month', month)

    if (error) {
      throw new Error(
        error.message.includes('does not exist')
          ? 'Homework gate is not applied yet — run migration 0010.'
          : error.message,
      )
    }

    return ((data ?? []) as { user_id: string }[]).map((r) => r.user_id)
  },

  async setHomeworkClearance(input: {
    userId: string
    courseId: string
    year: number
    month: number
    cleared: boolean
  }): Promise<void> {
    ensureConfigured()

    if (!input.cleared) {
      const { error } = await supabase
        .from('homework_clearances')
        .delete()
        .eq('user_id', input.userId)
        .eq('course_id', input.courseId)
        .eq('billing_year', input.year)
        .eq('billing_month', input.month)

      if (error) throw new Error(error.message)
      return
    }

    const user = (await supabase.auth.getUser()).data.user?.id

    const { error } = await supabase.from('homework_clearances').upsert(
      {
        user_id: input.userId,
        course_id: input.courseId,
        billing_year: input.year,
        billing_month: input.month,
        checked_by: user,
      },
      { onConflict: 'user_id, course_id, billing_year, billing_month' },
    )

    if (error) {
      throw new Error(
        error.message.includes('row-level security') || error.message.includes('permission')
          ? 'Could not save — make sure migration 0010 is applied and you are signed in as admin.'
          : error.message,
      )
    }
  },

  // ------------------------------------------------------------------
  // Assignments + submissions
  // ------------------------------------------------------------------
  async listAssignments(courseId?: string): Promise<Assignment[]> {
    ensureConfigured()

    let q = supabase
      .from('assignments')
      .select('*, courses ( title )')
      .order('billing_period', { ascending: false })

    if (courseId) q = q.eq('course_id', courseId)

    const { data, error } = await q
    if (error) throw new Error(error.message)

    return (data ?? []) as unknown as Assignment[]
  },

  async saveAssignment(assignment: Partial<Assignment> & { id?: string }): Promise<void> {
    ensureConfigured()

    const user = (await supabase.auth.getUser()).data.user?.id

    if (assignment.id) {
      const { error } = await supabase
        .from('assignments')
        .update(assignment)
        .eq('id', assignment.id)

      if (error) throw new Error(error.message)
    } else {
      const { error } = await supabase
        .from('assignments')
        .insert({ ...assignment, created_by: user })

      if (error) throw new Error(error.message)
    }
  },

  async listSubmissionCounts(period?: string, courseId?: string): Promise<Submission[]> {
    ensureConfigured()

    let q = supabase
      .from('submissions')
      .select('id, assignment_id, user_id, status, marks, feedback, reviewed_at, created_at, storage_path, note, assignments ( id, title, deadline, max_marks, course_id, billing_period, courses ( title ) ), students ( profiles ( full_name ), phone )')
      .order('created_at', { ascending: false })

    if (period) {
      const [y, m] = period.split('-')
      q = q.eq('assignments.billing_year', Number(y)).eq('assignments.billing_month', Number(m))
    }

    if (courseId) q = q.eq('assignments.course_id', courseId)

    const { data, error } = await q
    if (error) throw new Error(error.message)

    return (data ?? []) as unknown as Submission[]
  },

  async gradeSubmission(
    id: string,
    status: Submission['status'],
    marks: number | null,
    feedback: string,
  ): Promise<void> {
    ensureConfigured()

    const { error } = await supabase
      .from('submissions')
      .update({
        status,
        marks,
        feedback: feedback.trim() || null,
      })
      .eq('id', id)

    if (error) throw new Error(error.message)
  },

  async getSubmissionFileUrl(path: string): Promise<string> {
    ensureConfigured()

    const { data, error } = await supabase.storage
      .from('submissions')
      .createSignedUrl(path, 120)

    if (error) throw new Error(error.message)
    return data.signedUrl
  },

  // ------------------------------------------------------------------
  // Announcements, settings, reports, audit
  // ------------------------------------------------------------------
  async getLiveLink(classId: string): Promise<string> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('live_class_links')
      .select('meeting_url')
      .eq('class_id', classId)
      .maybeSingle()

    if (error) throw new Error(error.message)

    return (data as { meeting_url: string } | null)?.meeting_url ?? ''
  },

  async listAnnouncements(): Promise<Announcement[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('announcements')
      .select('*, courses ( title )')
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data ?? []) as unknown as Announcement[]
  },

  async saveAnnouncement(a: Partial<Announcement> & { id?: string }): Promise<void> {
    ensureConfigured()

    const user = (await supabase.auth.getUser()).data.user?.id
    const payload = { ...a, course_id: a.course_id || null, created_by: user }

    if (a.id) {
      const { created_by: _omit, ...rest } = payload
      const { error } = await supabase
        .from('announcements')
        .update(rest)
        .eq('id', a.id)

      if (error) throw new Error(error.message)
    } else {
      const { error } = await supabase.from('announcements').insert(payload)
      if (error) throw new Error(error.message)
    }
  },

  async deleteAnnouncement(id: string): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.from('announcements').delete().eq('id', id)

    if (error) throw new Error(error.message)
  },

  async getSettings(): Promise<AppSettings> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('app_settings')
      .select('*')
      .eq('id', 1)
      .single()

    if (error) throw new Error(error.message)

    return applySettingsFallbacks(data as Partial<AppSettings>)
  },

  async saveSettings(s: AppSettings): Promise<void> {
    ensureConfigured()

    const { error } = await supabase
      .from('app_settings')
      .update({
        payment_deadline_day: s.payment_deadline_day,
        registration_years: s.registration_years ?? null,
      })
      .eq('id', 1)

    if (error) throw new Error(error.message)
  },

  async approvedRevenue(
    periodFrom: string,
    periodTo: string,
  ): Promise<Array<{
    course_id: string
    course: string
    period: string
    total: number
    count: number
  }>> {
    ensureConfigured()

    const from = `${periodFrom}-01`
    const to = `${periodTo}-01`

    const { data, error } = await supabase
      .from('payments')
      .select('billing_year, billing_month, amount, courses ( title )')
      .eq('status', 'approved')
      .gte('billing_period', from)
      .lte('billing_period', to)

    if (error) throw new Error(error.message)

    const rows = (data ?? []) as unknown as Array<{
      billing_year: number
      billing_month: number
      amount: string | number
      courses?: { title: string } | null
    }>

    const map = new Map<string, {
      course_id: string
      course: string
      period: string
      total: number
      count: number
    }>()

    for (const r of rows) {
      const key = `${r.courses?.title ?? ''}|${r.billing_year}-${String(r.billing_month).padStart(2, '0')}`

      const item = map.get(key) ?? {
        course_id: key,
        course: r.courses?.title ?? 'Unknown course',
        period: `${r.billing_year}-${String(r.billing_month).padStart(2, '0')}`,
        total: 0,
        count: 0,
      }

      item.total += Number(r.amount)
      item.count += 1
      map.set(key, item)
    }

    return [...map.values()].sort(
      (a, b) => b.period.localeCompare(a.period) || a.course.localeCompare(b.course),
    )
  },

  async listAuditLogs(): Promise<AuditLog[]> {
    ensureConfigured()

    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) throw new Error(error.message)
    return (data ?? []) as AuditLog[]
  },

  // ------------------------------------------------------------------
  // Question papers + tutes
  // ------------------------------------------------------------------
  async listQuestionPapers(courseId?: string): Promise<QuestionPaper[]> {
    ensureConfigured()

    let q = supabase
      .from('question_papers')
      .select('*, courses ( title )')
      .order('paper_year', { ascending: false })
      .order('title', { ascending: true })

    if (courseId) q = q.eq('course_id', courseId)

    const { data, error } = await q
    if (error) throw new Error(error.message)

    return (data ?? []) as unknown as QuestionPaper[]
  },

  async saveQuestionPaper(paper: Partial<QuestionPaper> & { id?: string }): Promise<void> {
    ensureConfigured()
    assertGoogleDrive(paper.drive_url ?? '')

    const user = (await supabase.auth.getUser()).data.user?.id

    if (paper.id) {
      const { error } = await supabase
        .from('question_papers')
        .update(paper)
        .eq('id', paper.id)

      if (error) throw new Error(error.message)
    } else {
      const { error } = await supabase
        .from('question_papers')
        .insert({ ...paper, created_by: user })

      if (error) throw new Error(error.message)
    }
  },

  async deleteQuestionPaper(id: string): Promise<void> {
    ensureConfigured()

    const { error } = await supabase
      .from('question_papers')
      .delete()
      .eq('id', id)

    if (error) throw new Error(error.message)
  },

  async listTutes(courseId?: string): Promise<Tute[]> {
    ensureConfigured()

    let q = supabase
      .from('tutes')
      .select('*, courses ( title )')
      .order('topic_no', { ascending: true })
      .order('title', { ascending: true })

    if (courseId) q = q.eq('course_id', courseId)

    const { data, error } = await q
    if (error) throw new Error(error.message)

    return (data ?? []) as unknown as Tute[]
  },

  async saveTute(tute: Partial<Tute> & { id?: string }): Promise<void> {
    ensureConfigured()
    assertGoogleDrive(tute.drive_url ?? '')

    const user = (await supabase.auth.getUser()).data.user?.id

    if (tute.id) {
      const { error } = await supabase
        .from('tutes')
        .update(tute)
        .eq('id', tute.id)

      if (error) throw new Error(error.message)
    } else {
      const { error } = await supabase
        .from('tutes')
        .insert({ ...tute, created_by: user })

      if (error) throw new Error(error.message)
    }
  },

  async deleteTute(id: string): Promise<void> {
    ensureConfigured()

    const { error } = await supabase.from('tutes').delete().eq('id', id)

    if (error) throw new Error(error.message)
  },
}

/** Only https URLs are accepted for external video/meeting links. */
function assertHttps(url: string): void {
  const trimmed = url.trim()

  if (!trimmed.startsWith('https://')) {
    throw new Error('External links must start with https://')
  }

  if (/[ <>"]/.test(trimmed)) {
    throw new Error('External links may not contain spaces or quotes.')
  }
}

function assertGoogleDrive(url: string): void {
  const trimmed = url.trim().replace(/[?#].*$/, '')

  if (!trimmed.startsWith('https://')) {
    throw new Error('The link must start with https://')
  }

  let host = ''

  try {
    host = new URL(trimmed).hostname
  } catch {
    throw new Error('That is not a valid URL.')
  }

  if (host !== 'drive.google.com' && host !== 'docs.google.com') {
    throw new Error('Use a Google Drive link, e.g. https://drive.google.com/file/d/…')
  }

  if (/[ <>"]/.test(url.trim())) {
    throw new Error('Links may not contain spaces or quotes.')
  }
}
