import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/** True when the publishable (anon) key configuration is present. */
export const isSupabaseConfigured = Boolean(url && key)

/**
 * Browser-safe Supabase client. ONLY the publishable (anon) key is used here.
 * The service-role key must NEVER be imported into frontend code; privileged
 * operations run in the database behind RLS and security-definer functions.
 */
export const supabase = createClient(
  url ?? 'http://placeholder.invalid',
  key ?? 'placeholder',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  },
)

export function ensureConfigured(): void {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file (see docs/SETUP.md).',
    )
  }
}

