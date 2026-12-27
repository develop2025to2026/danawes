/** Shared URL helpers for the admin pages. */

/** RFC-4122 style UUID check (used for user-ID inputs and safety). */
export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.trim())
}

/** Accepts common YouTube link forms; returns true when https and a known YouTube pattern. */
export function assertUrl(url: string): boolean {
  if (!url.startsWith('https://')) return false
  if (/[ <>"']/.test(url)) return false
  try {
    const parsed = new URL(url)
    const isYouTube = /(^|\.)youtube\.com$/.test(parsed.hostname) || parsed.hostname === 'youtu.be'
    return isYouTube
  } catch {
    return false
  }
}

/** Similarly strict for any meeting/other https link. */
export function assertHttpsUrl(url: string): boolean {
  if (!url.startsWith('https://')) return false
  if (/[ <>"']/.test(url)) return false
  try {
    void new URL(url)
    return true
  } catch {
    return false
  }
}

/**
 * Google Drive links only (question papers & tutes). Accepts the
 * standard drive/document hostnames; client downloads happen inside
 * Drive, so no file bytes ever touch our servers.
 */
export function assertDriveUrl(url: string): boolean {
  if (!url.startsWith('https://')) return false
  if (/[ <>"']/.test(url)) return false
  try {
    const parsed = new URL(url)
    return /(^|\.)google\.com$/.test(parsed.hostname) && /^(drive|docs)\.google\.com$/.test(parsed.hostname)
  } catch {
    return false
  }
}
