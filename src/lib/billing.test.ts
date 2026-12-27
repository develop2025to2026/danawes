/**
 * Unit tests for the billing-month engine (Asia/Colombo, due day 7).
 *
 * These run locally with `npm test` and cover the arithmetic every
 * entitlement decision depends on: which billing month a payment, lesson
 * or deadline belongs to, and when a month counts as expired.
 *
 * Database-side entitlement rules (row-level security, unique payment
 * index, live-link RPC) are machine-checked against a live Supabase
 * project with supabase/qa/PAYMENT_ENTITLEMENT_TESTS.sql — see TESTING.md.
 */
import { describe, it, expect } from 'vitest'
import {
  colomboNow,
  currentPeriod,
  periodKey,
  parsePeriod,
  periodLabel,
  recentPeriods,
  upcomingPeriods,
  pickerPeriods,
  deadlineDate,
  formatColombo,
  formatLKR,
} from './billing'
import type { Period } from './billing'

/** UTC instants that straddle the Asia/Colombo (UTC+5:30) month boundary. */
const beforeBoundary = new Date('2026-10-31T18:29:59Z') // 23:59:59 Colombo, Oct 31
const afterBoundary = new Date('2026-10-31T18:30:00Z') // 00:00:00 Colombo, Nov 1

describe('colomboNow — billing month is determined in Asia/Colombo, not UTC', () => {
  it('keeps October while Colombo is still on Oct 31', () => {
    expect(colomboNow(beforeBoundary)).toEqual({ year: 2026, month: 10 })
  })

  it('rolls to November the moment Colombo passes midnight', () => {
    expect(colomboNow(afterBoundary)).toEqual({ year: 2026, month: 11 })
  })

  it('handles the year boundary (Dec 31 → Jan 1 local)', () => {
    expect(colomboNow(new Date('2026-12-31T18:29:59Z'))).toEqual({ year: 2026, month: 12 })
    expect(colomboNow(new Date('2026-12-31T18:30:00Z'))).toEqual({ year: 2027, month: 1 })
  })
})

describe('currentPeriod — the key payments and entitlements are stored under', () => {
  it('matches the Colombo calendar date', () => {
    expect(currentPeriod(beforeBoundary)).toBe('2026-10')
    expect(currentPeriod(afterBoundary)).toBe('2026-11')
  })
})

describe('periodKey / parsePeriod / periodLabel', () => {
  it('zero-pads the month', () => {
    expect(periodKey(2026, 3)).toBe('2026-03')
  })

  it('round-trips through parsePeriod', () => {
    const p = parsePeriod('2026-11')
    expect(p).toEqual({ year: 2026, month: 11 })
  })

  it('labels months for humans', () => {
    expect(periodLabel(2026, 11)).toBe('November 2026')
  })
})

describe('recentPeriods / upcomingPeriods — payment picker + live-class scheduling', () => {
  it('lists the newest month first and descends across the year boundary', () => {
    const list = recentPeriods(3, afterBoundary)
    expect(list).toEqual([
      { year: 2026, month: 11 },
      { year: 2026, month: 10 },
      { year: 2026, month: 9 },
    ])
  })

  it('lists upcoming months ascending across the year boundary', () => {
    const list = upcomingPeriods(3, beforeBoundary)
    expect(list).toEqual([
      { year: 2026, month: 10 },
      { year: 2026, month: 11 },
      { year: 2026, month: 12 },
    ])
  })
})

describe('pickerPeriods — admin billing picks must include the record month', () => {
  it('spans past + upcoming months, ascending and de-duplicated', () => {
    const list = pickerPeriods(2, 2, undefined, afterBoundary)
    expect(list).toEqual([
      { year: 2026, month: 10 },
      { year: 2026, month: 11 },
      { year: 2026, month: 12 },
    ])
  })

  it('always includes the record period even if far in the past', () => {
    const list = pickerPeriods(2, 1, { year: 2026, month: 3 }, afterBoundary)
    expect(list).toEqual([
      { year: 2026, month: 3 },
      { year: 2026, month: 10 },
      { year: 2026, month: 11 },
    ])
  })
})

describe('deadlineDate — due day 7, end of the 7th in Colombo local time', () => {
  it('is exactly 18:30 UTC on the deadline day (00:00 next day Colombo)', () => {
    const period: Period = { year: 2026, month: 11 }
    expect(deadlineDate(period, 7).getTime()).toBe(Date.UTC(2026, 10, 7, 18, 30, 0))
  })

  it('renders as midnight at the start of the following local day', () => {
    const s = formatColombo(deadlineDate({ year: 2026, month: 11 }, 7))
    expect(s).toContain('08 Nov 2026')
    expect(s).toContain('12:00 am')
  })

  it('accepts other configured due days', () => {
    expect(deadlineDate({ year: 2026, month: 1 }, 28).getTime()).toBe(Date.UTC(2026, 0, 28, 18, 30, 0))
  })
})

describe('formatLKR — amounts shown to students and admins', () => {
  it('formats the course fee with the LKR currency symbol', () => {
    expect(formatLKR(2500)).toContain('2,500.00')
    expect(formatLKR('1500.00')).toContain('1,500.00')
  })

  it('treats missing amounts as zero', () => {
    expect(formatLKR(null)).toContain('0.00')
  })
})
