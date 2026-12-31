import type { Metadata } from 'next'
import type { Media } from '@/payload-types'
import { getSettings } from './payload'

type SeoInput = {
  title?: string | null
  description?: string | null
  path: string
  image?: Media | number | string | null
  seo?: {
    title?: string | null
    description?: string | null
    image?: any
    canonical?: string | null
    noindex?: boolean | null
  } | null
  type?: 'website' | 'article'
  publishedTime?: string | null
  absoluteTitle?: boolean
}

export const siteUrl = async (): Promise<string> => {
  const s = await getSettings().catch(() => null)

  return (
    s?.siteUrl ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    'https://marketmindlabs.in'
  ).replace(/\/$/, '')
}

export const mediaUrl = (m: any, size?: string): string | null => {
  if (!m || typeof m !== 'object') return null

  const u = (size && m.sizes?.[size]?.url) || m.url

  if (typeof u !== 'string' || !u.trim()) return null

  const value = u.trim()

  if (value.startsWith('/') && !value.startsWith('//')) {
    return value
  }

  try {
    const url = new URL(value)

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null
    }

    const localHosts = new Set([
      'localhost',
      '127.0.0.1',
      '[::1]',
      'marketmindlabs.in',
      'www.marketmindlabs.in',
    ])

    if (process.env.NEXT_PUBLIC_SERVER_URL) {
      try {
        localHosts.add(
          new URL(process.env.NEXT_PUBLIC_SERVER_URL).hostname
        )
      } catch {
        // Ignore invalid server URL configuration.
      }
    }

    if (
      localHosts.has(url.hostname) &&
      url.pathname.startsWith('/api/media/file/')
    ) {
      return `${url.pathname}${url.search}`
    }

    return value
  } catch {
    return null
  }
}

export const absolute = (
  base: string,
  url: string | null
): string | null =>
  url ? (url.startsWith('http') ? url : `${base}${url}`) : null

export const isIndexingEnabled = (settings?: { allowIndexing?: boolean | null } | null): boolean =>
  process.env.SITE_INDEXING_ENABLED === 'true' &&
  settings?.allowIndexing !== false &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')

export async function buildMetadata(
  input: SeoInput
): Promise<Metadata> {
  const settings = await getSettings().catch(() => null)
  const base = await siteUrl()

  const title =
    input.seo?.title ||
    input.title ||
    settings?.defaultTitle ||
    'MarketMind Labs'

  const description =
    input.seo?.description ||
    input.description ||
    settings?.defaultDescription ||
    undefined

  const img = absolute(
    base,
    mediaUrl(input.seo?.image, 'og') ||
      mediaUrl(input.image, 'og') ||
      mediaUrl(settings?.ogImage, 'og') ||
      '/assets/img/og-image.jpg'
  )

  const canonical =
    input.seo?.canonical ||
    `${base}${input.path === '/' ? '/' : input.path}`

  const noindex =
    Boolean(input.seo?.noindex) ||
    !isIndexingEnabled(settings)

  const fullTitle =
    input.absoluteTitle || input.path === '/'
      ? title
      : `${title}${settings?.titleSuffix ?? ' | MarketMind Labs'}`

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: input.type || 'website',
      siteName: settings?.businessName || 'MarketMind Labs',
      locale: 'en_IN',
      url: canonical,
      title: fullTitle,
      description,
      images: img
        ? [{ url: img, width: 1200, height: 630 }]
        : undefined,
      ...(input.publishedTime
        ? { publishedTime: input.publishedTime }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: img ? [img] : undefined,
    },
  }
}