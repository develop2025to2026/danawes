/** Billing-month helpers. Billing time zone: Asia/Colombo. */

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Current billing month as {year, month(1-12)} in Asia/Colombo. */
export function colomboNow(now: Date = new Date()): { year: number; month: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now)
  const year = Number(parts.find((p) => p.type === 'year')?.value)
  const month = Number(parts.find((p) => p.type === 'month')?.value)
  return { year, month }
}

export function periodKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`
}

export function currentPeriod(now: Date = new Date()): string {
  const { year, month } = colomboNow(now)
  return periodKey(year, month)
}

export interface Period {
  year: number
  month: number // 1-12
}

export function parsePeriod(period: string): Period {
  const [y, m] = period.split('-')
  return { year: Number(y), month: Number(m) }
}

/**
 * Normalize a database `billing_period` to its "YYYY-MM" key.
 *
 * Postgres `date` columns arrive over PostgREST as "YYYY-MM-DD" (the
 * generated billing period is always the 1st), while pickers and the
 * current-period helper use "YYYY-MM". Comparing those raw strings
 * never matches, which hid paid content from students.
 */
export function periodOf(value: string): string {
  return value.slice(0, 7)
}

export function periodLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month - 1]} ${year}`
}

export function periodDate(year: number, month: number): Date {
  // Used for the generated billing_period column style keys.
  return new Date(Date.UTC(year, month - 1, 1))
}

/** Recent billing months, newest first, for pickers. */
export function recentPeriods(count = 12, now: Date = new Date()): Period[] {
  const { year, month } = colomboNow(now)
  const out: Period[] = []
  let y = year
  let m = month
  for (let i = 0; i < count; i++) {
    out.push({ year: y, month: m })
    m -= 1
    if (m === 0) {
      m = 12
      y -= 1
    }
  }
  return out
}

/** Upcoming months (now + N months) for scheduling live classes. */
export function upcomingPeriods(count = 12, now: Date = new Date()): Period[] {
  const { year, month } = colomboNow(now)
  const out: Period[] = []
  let y = year
  let m = month
  for (let i = 0; i < count; i++) {
    out.push({ year: y, month: m })
    m += 1
    if (m === 13) {
      m = 1
      y += 1
    }
  }
  return out
}

/**
 * Ascending, de-duplicated billing-period options for admin pickers:
 * `pastCount` months back through the current month, plus `futureCount`
 * months forward. A record's own period can be passed as `extra` so the
 * picker always shows the correct value when editing old records.
 */
export function pickerPeriods(
  pastCount: number,
  futureCount: number,
  extra?: Period,
  now: Date = new Date(),
): Period[] {
  const map = new Map<string, Period>()
  for (const p of [
    ...recentPeriods(pastCount, now),
    ...upcomingPeriods(futureCount, now),
    ...(extra ? [extra] : []),
  ]) {
    map.set(periodKey(p.year, p.month), p)
  }
  return [...map.values()].sort((a, b) => a.year - b.year || a.month - b.month)
}

/**
 * Deadline instant for a billing month: the END of the deadline day in
 * Colombo local time. Colombo is UTC+5:30 with no DST, so local 00:00 on
 * the day AFTER the deadline equals 18:30 UTC on the deadline day itself.
 * Due day comes from app_settings.payment_deadline_day (default 7).
 */
export function deadlineDate(period: Period, deadlineDay: number): Date {
  const year = period.year
  const month = period.month
  return new Date(Date.UTC(year, month - 1, deadlineDay, 18, 30, 0))
}

/** Format a Colombo local timestamp, e.g. "Wed, 05 Nov 2026, 6:30 PM". */
export function formatColombo(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d)
}

export function isPastColombo(iso: string | Date): boolean {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return d.getTime() <= Date.now()
}

export function formatLKR(amount: string | number | null | undefined): string {
  const n = typeof amount === 'string' ? Number(amount) : (amount ?? 0)
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    maximumFractionDigits: 2,
  }).format(n)
}
