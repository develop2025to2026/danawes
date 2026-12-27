import { ensureConfigured, supabase } from '../supabase'
import { applySettingsFallbacks, siteSettingsFallback } from '../site-config'
import type { AppSettings, Course } from '../types'

/** Public website data (courses catalog + contact/payment settings). */
export const publicApi = {
  async listCourses(activeOnly = true): Promise<Course[]> {
    ensureConfigured()
    let q = supabase.from('courses').select('*').order('created_at', { ascending: true })
    if (activeOnly) q = q.eq('is_active', true)
    const { data, error } = await q
    if (error) throw new Error(error.message)
    return (data ?? []) as Course[]
  },

  async getCourse(id: string): Promise<Course> {
    ensureConfigured()
    const { data, error } = await supabase.from('courses').select('*').eq('id', id).maybeSingle()
    if (error) throw new Error(error.message)
    if ((!data as unknown) || !(data as Course).is_active) {
      throw new Error('NOT_FOUND')
    }
    return data as Course
  },

  async getSettings(): Promise<AppSettings> {
    ensureConfigured()
    try {
      const { data, error } = await supabase.from('app_settings').select('*').eq('id', 1).single()
      if (error) throw new Error(error.message)
      // Blank DB fields are filled from the code constants so contact
      // information can never render as "not published".
      return applySettingsFallbacks(data as Partial<AppSettings>)
    } catch {
      // Contact / bank details must never fail — fall back to the
      // code-defined site facts (src/lib/site-config.ts).
      return siteSettingsFallback()
    }
  },
}
