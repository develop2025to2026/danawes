import { formatLKR, periodLabel } from './billing'

/**
 * Sri Lankan phone normalization + internal auth identity mapping.
 *
 * Students sign in with their phone number. Supabase phone auth requires an
 * SMS OTP provider (paid) which this LMS does not use. Instead we create a
 * standard email/password identity whose address is deterministically derived
 * from the normalized E.164 number:
 *
 *     +94 77 1234567  ->  94771234567@phone.identity.manusha.lms
 *
 * The password hash is still managed entirely by Supabase Auth (bcrypt) and
 * the real phone number is stored in public.students.phone. This mapping is
 * server-agnostic, free, and keeps login one-tap simple for students.
 */
const IDENTITY_DOMAIN = 'phone.identity.manusha.lms'

export interface PhoneResult {
  e164: string
  digits: string
  identityEmail: string
}

export function isLikelyPhone(input: string): boolean {
  return /^[+0-9][0-9\s-]*$/.test(input.trim())
}

export function normalizePhone(input: string): PhoneResult | null {
  const trimmed = input.trim().replace(/[\s-]/g, '')
  if (!trimmed) return null

  let digits = trimmed.replace(/^\+/, '')
  if (digits.startsWith('94')) {
    // +94 / 94 prefix: expect country code + 9 digits
    digits = digits
  } else if (digits.startsWith('0')) {
    // local 0-prefix, e.g. 0771234567
    digits = '94' + digits.slice(1)
  } else {
    return null
  }

  if (!/^94[0-9]{9}$/.test(digits)) return null
  const e164 = '+' + digits
  return { e164, digits, identityEmail: `${digits}@${IDENTITY_DOMAIN}` }
}

export function formatPhone(e164: string): string {
  // +94 7X XXX XXXX for mobile numbers; falls back to raw when unusual.
  const m = e164.match(/^\+94(7\d)(\d{3})(\d{4})$/)
  if (m) return `+94 ${m[1]} ${m[2]} ${m[3]}`
  const m2 = e164.match(/^\+94(\d{2})(\d{3})(\d{4})$/)
  if (m2) return `+94 ${m2[1]} ${m2[2]} ${m2[3]}`
  return e164
}

export function whatsappLink(whatsappNumber: string, text?: string): string {
  const digits = whatsappNumber.replace(/[^0-9]/g, '')
  const msg = text ? `?text=${encodeURIComponent(text)}` : ''
  return `https://wa.me/${digits}${msg}`
}

/**
 * Prefilled WhatsApp receipt message for a course + billing month.
 * Honest by design: it ASKS the teacher to verify the bank payment and
 * reminds the student to attach the receipt — it never claims anything
 * has been verified or approved.
 */
export function paymentReceiptText(
  fullName: string,
  phone: string,
  course: string,
  year: number,
  month: number,
  amount: number | string,
): string {
  return [
    `Hello Sir, I am ${fullName} (${phone}).`,
    `I have paid the ${periodLabel(year, month)} fee for "${course}" — ${formatLKR(amount)}.`,
    'Please verify the payment when you get time. I will attach the bank receipt here in this chat.',
  ].join('\n')
}
