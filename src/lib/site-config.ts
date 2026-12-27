import type { AppSettings } from './types'

/**
 * Real-world site facts kept IN CODE so the public pages work even when
 * Supabase is offline or not yet configured — the contact / bank details
 * never depend on the database. The `app_settings` table (0008) still lets
 * the admin adjust these later; the API layer prefers live values and falls
 * back to these constants when the database cannot be reached.
 *
 * ── EDIT HERE to change the teacher's WhatsApp number or bank accounts ──
 */

/** E.164 digits for wa.me links, e.g. 94771234567. */
export const SITE_WHATSAPP_NUMBER = '94761020517'

/** Name shown as the teacher across the student portal. */
export const SITE_TEACHER_NAME = 'Manusha Gamage'

/** Monthly fee deadline (billing-period day of month). */
export const SITE_PAYMENT_DEADLINE_DAY = 15

/** Any bank account below may receive the monthly class fee. */
export interface SiteBankAccount {
  bank: string
  branch: string
  accountName: string
  accountNumber: string
}

export const SITE_BANK_ACCOUNTS: SiteBankAccount[] = [
  {
    bank: "People's Bank",
    branch: 'Kamburupitiya',
    accountName: 'KG Manusha Indunil',
    accountNumber: '133200160069579',
  },
  {
    bank: 'Bank of Ceylon',
    branch: 'Matara',
    accountName: 'INDUNIL KGM',
    accountNumber: '70130244',
  },
  {
    bank: 'Sampath Bank',
    branch: 'Kamburupitiya',
    accountName: 'K G Manusha Indunil',
    accountNumber: '120652393220',
  },
]

/** What to send on WhatsApp after depositing (shown on payment pages). */
export const SITE_BANK_INSTRUCTIONS = `✅ මුදල් තැන්පත් කිරීමෙන් අනතුරුව පහත තොරතුරු WhatsApp මඟින් එවන්න:
• දරුවාගේ සම්පූර්ණ නම සහා phone number
• තැන්පතු පත්‍රිකාවේ ඡායාරූපයක් හෝ Payment Screenshot එක

⚠️ සැලකිල්ලට ගන්න: ඔබගේ ගෙවීම තහවුරු කිරීම සඳහා ඉහත තොරතුරු එවීම අනිවාර්ය වේ.`

/** Human-readable WhatsApp phone shown on the site's contact pages. */
export const SITE_CONTACT_PHONE = '076 102 0517'

/** Registration form year options used when the database hasn't a list yet. */
export const SITE_REGISTRATION_YEARS = [new Date().getFullYear(), new Date().getFullYear() + 1]

/** Social profiles shown under "Our Social Media" on the home page. */
export interface SiteSocialLink {
  id: 'facebook' | 'youtube' | 'tiktok' | 'whatsapp'
  name: string
  handle: string
  url: string
}

export const SITE_SOCIAL_LINKS: SiteSocialLink[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    handle: 'Commerce with Manusha',
    url: 'https://www.facebook.com/share/1Uyy4YBbEJ/',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@manushagamage99',
    url: 'https://youtube.com/@manushagamage99?si=ltRkUVQo3cRRQAEm',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@manusha.gamage',
    url: 'https://www.tiktok.com/@manusha.gamage?_r=1&_t=ZS-99UupqcfGdA',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Channel',
    handle: 'Commerce with Manusha',
    url: 'https://whatsapp.com/channel/0029VbDLKSA0AgW7zbU1DL1t',
  },
]

/** Contact e-mail shown on the site's contact pages. */
export const SITE_CONTACT_EMAIL = 'manushagamage055@gmail.com'

/** Postal address shown on the site's contact pages. */
export const SITE_CONTACT_ADDRESS = '245/C, Ihala Vitiyala, Karagoda Uyangoda'

/**
 * Shape of `app_settings` filled purely from code — used as the fallback
 * whenever the database is unreachable / not yet configured.
 */
export function siteSettingsFallback(): AppSettings {
  return {
    id: 1,
    payment_deadline_day: SITE_PAYMENT_DEADLINE_DAY,
    bank_instructions: SITE_BANK_INSTRUCTIONS,
    bank_name: SITE_BANK_ACCOUNTS[0].bank,
    bank_account_name: SITE_BANK_ACCOUNTS[0].accountName,
    bank_account_number: SITE_BANK_ACCOUNTS[0].accountNumber,
    bank_branch: SITE_BANK_ACCOUNTS[0].branch,
    whatsapp_number: SITE_WHATSAPP_NUMBER,
    whatsapp_display: SITE_TEACHER_NAME,
    registration_years: SITE_REGISTRATION_YEARS,
  }
}

/**
 * DB row over code fallback — except the site facts the teacher wants
 * managed purely in code: bank details and the WhatsApp contact are
 * ALWAYS taken from the constants below, never from the database, so
 * the backend can never show different (or empty) values.
 * Configurable DB values (deadline, registration years) still win.
 */
export function applySettingsFallbacks(
  row: Partial<AppSettings> | null | undefined,
): AppSettings {
  const base = siteSettingsFallback()
  if (!row) return base
  return {
    id: row.id ?? base.id,
    payment_deadline_day: row.payment_deadline_day ?? base.payment_deadline_day,
    // Code-managed site facts (bank + WhatsApp) NEVER come from the DB:
    bank_instructions: base.bank_instructions,
    bank_name: base.bank_name,
    bank_account_name: base.bank_account_name,
    bank_account_number: base.bank_account_number,
    bank_branch: base.bank_branch,
    whatsapp_number: base.whatsapp_number,
    whatsapp_display: base.whatsapp_display,
    registration_years:
      row.registration_years && row.registration_years.length > 0
        ? row.registration_years
        : base.registration_years,
  }
}
