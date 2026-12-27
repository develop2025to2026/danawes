/**
 * Colombo (Asia/Colombo) wall-clock helpers for admin datetime controls.
 *
 * Sri Lanka uses a fixed UTC+05:30 offset with no daylight saving, so a
 * `datetime-local` value can be converted with the constant offset. The
 * reverse direction (stored UTC instant → local input value) must use
 * Intl with an explicit time zone: parsing an already-formatted string
 * with `new Date()` would interpret it in the *browser's* timezone and
 * shift the schedule on machines outside Sri Lanka.
 */

/** Convert a datetime-local string (Colombo wall clock) to a UTC ISO instant. */
export function colomboToIso(local: string): string {
  return new Date(local + ':00+05:30').toISOString()
}

/**
 * Render a stored UTC instant as Colombo wall clock in datetime-local
 * format (YYYY-MM-DDTHH:mm), regardless of the machine's local timezone.
 */
export function isoToColomboLocal(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  // Some engines emit hour "24" for midnight; datetime-local expects "00".
  const hour = get('hour') === '24' ? '00' : get('hour')
  return `${get('year')}-${get('month')}-${get('day')}T${hour}:${get('minute')}`
}
