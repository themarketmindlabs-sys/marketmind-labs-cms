import type { MetadataRoute } from 'next'
import { getSettings } from '@/lib/payload'
import { siteUrl, isIndexingEnabled } from '@/lib/seo'

export const revalidate = 3600

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSettings()

  if (!isIndexingEnabled(settings)) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }

  const base = await siteUrl()

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/next/'],
    },
    sitemap: `${base}/sitemap.xml`,
  }
}