/** Turns a YouTube or Vimeo link into a privacy-friendly embed URL */
export const videoEmbed = (url?: string | null): string | null => {
  if (!url) return null
  try {
    const u = new URL(url)
    if (/youtu\.be$/.test(u.hostname)) return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`
    if (/youtube\.com$/.test(u.hostname)) {
      const id = u.searchParams.get('v') || u.pathname.split('/').pop()
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
    }
    if (/vimeo\.com$/.test(u.hostname)) return `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean).pop()}?dnt=1`
  } catch {}
  return null
}
