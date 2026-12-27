import { useEffect } from 'react'

/**
 * Per-page SEO: sets the document title (and description meta) while the
 * page is mounted, then restores the defaults on unmount. Used by the
 * public pages so every route has its own search-engine friendly title.
 */
export function usePageMeta(title: string, description?: string): void {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title

    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const previousDescription = metaDesc?.content ?? null
    if (description && metaDesc) metaDesc.content = description

    return () => {
      document.title = previousTitle
      if (metaDesc && previousDescription !== null) metaDesc.content = previousDescription
    }
  }, [title, description])
}
