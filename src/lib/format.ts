export const formatDate = (iso?: string | null): string =>
  iso ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(iso)) : ''

export const telHref = (n: string): string => `tel:${n.replace(/[^\d+]/g, '')}`

export const waHref = (number?: string | null, text?: string | null): string | null =>
  number ? `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}` : null

/** Rough reading time from Lexical JSON */
export const readingTime = (content: unknown): number => {
  const text = JSON.stringify(content ?? '').replace(/"[a-zA-Z]+":/g, ' ')
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}
