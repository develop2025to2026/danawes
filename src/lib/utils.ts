
/** Tiny classname join helper (no external dependency). */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

/**
 * Format a YouTube URL into an embeddable URL.
 * Returns null when the URL is missing or invalid.
 */
export function youtubeEmbedUrl(
  url: string | null | undefined,
): string | null {
  const trimmed = url?.trim() ?? ''

  if (!trimmed) {
    return null
  }

  let out: string | null = null

  const watch = trimmed.match(
    /^https?:\/\/(www\.|m\.)?youtube\.com\/watch\?v=([\w-]+)/,
  )

  const short = trimmed.match(
    /^https?:\/\/(www\.)?youtu\.be\/([\w-]+)/,
  )

  const shorts = trimmed.match(
    /^https?:\/\/(www\.|m\.)?youtube\.com\/shorts\/([\w-]+)/,
  )

  const embed = trimmed.match(
    /^https?:\/\/(www\.)?youtube\.com\/embed\/([\w-]+)/,
  )

  if (watch) {
    out = `https://www.youtube.com/embed/${watch[2]}`
  } else if (short) {
    out = `https://www.youtube.com/embed/${short[2]}`
  } else if (shorts) {
    out = `https://www.youtube.com/embed/${shorts[2]}`
  } else if (embed) {
    out = `https://www.youtube.com/embed/${embed[2]}`
  }

  return out
}
