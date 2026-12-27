/**
 * Unit tests for the Colombo wall-clock conversions used by the admin
 * Live Classes and Assignments editors.
 *
 * Regression guard: isoToColomboLocal must NOT parse the formatted
 * string in the browser's local timezone — that used to shift schedules
 * on machines outside Sri Lanka. Output below must be identical on any
 * timezone of this machine.
 */
import { describe, it, expect } from 'vitest'
import { colomboToIso, isoToColomboLocal } from './time'

describe('colomboToIso — datetime-local (Colombo) → UTC instant', () => {
  it('applies the fixed +05:30 offset', () => {
    // 18:30 Colombo == 13:00 UTC
    expect(colomboToIso('2026-11-05T18:30')).toBe('2026-11-05T13:00:00.000Z')
  })

  it('rounds down through midnight into the previous UTC day', () => {
    // 00:15 Colombo on Nov 6 == 18:45 UTC on Nov 5
    expect(colomboToIso('2026-11-06T00:15')).toBe('2026-11-05T18:45:00.000Z')
  })
})

describe('isoToColomboLocal — stored UTC instant → Colombo wall clock', () => {
  it('renders the Colombo time, not the machine-local time', () => {
    expect(isoToColomboLocal('2026-11-05T13:00:30.000Z')).toBe('2026-11-05T18:30')
  })

  it('crosses the UTC date boundary correctly (UTC Nov 5 → Colombo Nov 6)', () => {
    expect(isoToColomboLocal('2026-11-05T18:30:00.000Z')).toBe('2026-11-06T00:00')
  })

  it('round-trips through colomboToIso within the same local day', () => {
    const local = '2026-12-20T09:45'
    expect(isoToColomboLocal(colomboToIso(local))).toBe(local)
  })
})
