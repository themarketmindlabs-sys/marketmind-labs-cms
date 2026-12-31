const routes: Record<string, string> = {
  posts: '/insights',
  services: '/services',
  projects: '/work',
  'case-studies': '/case-studies',
  pages: '',
}

/** Link used by the dashboard's Preview button and live preview panel */
export const previewPath = (collection: string, slug?: string | null): string => {
  if (!slug) return ''
  const base = process.env.NEXT_PUBLIC_SERVER_URL || ''
  const path = `${routes[collection] ?? ''}/${slug}`
  return `${base}/next/preview?path=${encodeURIComponent(path)}`
}


/** Accept only supported internal preview path formats. */
export const isSafePreviewPath = (path: string): boolean => {
  if (path === '/') return true
  if (path.length > 100) return false
  if (/[^a-z0-9/-]/.test(path)) return false

  const slug = '[a-z0-9](?:[a-z0-9-]{0,78}[a-z0-9])?'

  const collectionPath = new RegExp(
    '^/(?:insights|services|work|case-studies)/' + slug + '$'
  )

  const simplePagePath = new RegExp('^/' + slug + '$')

  const reserved = new Set([
    'admin', 'api', 'next', 'account', 'signin',
    'signup', 'verify-email', 'assets', 'media',
    'reset-password', 'forgot-password',
  ])

  if (collectionPath.test(path)) return true

  return simplePagePath.test(path) &&
    !reserved.has(path.slice(1))
}
