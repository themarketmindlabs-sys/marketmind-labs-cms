import type { MetadataRoute } from 'next'
import { payloadClient, getSettings } from '@/lib/payload'
import { siteUrl, isIndexingEnabled } from '@/lib/seo'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSettings()

  if (!isIndexingEnabled(settings)) return []

  const base = await siteUrl()
  const p = await payloadClient()

  const q = async (
    collection: 'services' | 'projects' | 'case-studies' | 'posts' | 'pages',
    prefix: string,
  ) => {
    const result = await p.find({
      collection,
      where: { _status: { equals: 'published' } },
      limit: 5000,
      depth: 0,
      pagination: false,
      overrideAccess: false,
    })

    return result.docs
      .filter((d: any) => d.slug && !d.seo?.noindex && d.visible !== false)
      .map((d: any) => ({
        url: `${base}${prefix}/${d.slug}`,
        lastModified: new Date(d.updatedAt),
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      }))
  }

  const [services, projects, cases, posts, pages] = await Promise.all([
    q('services', '/services'),
    q('projects', '/work'),
    q('case-studies', '/case-studies'),
    q('posts', '/insights'),
    q('pages', ''),
  ])

  const paths = [
    '/',
    '/services',
    '/about',
    '/contact',
    '/free-marketing-audit',
    '/book-a-consultation',
    ...(projects.length ? ['/work'] : []),
    ...(cases.length ? ['/case-studies'] : []),
    ...(posts.length ? ['/insights'] : []),
  ]

  const statics = paths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: 'monthly' as const,
    priority: path === '/' ? 1 : 0.8,
  }))

  return [...statics, ...services, ...projects, ...cases, ...posts, ...pages]
}