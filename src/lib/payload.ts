import 'server-only'
import { getPayload } from 'payload'
import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { cache } from 'react'
import type { Where } from 'payload'
import { publicSocialLinks } from './social'

export const payloadClient = cache(async () => getPayload({ config }))

/** True when a logged-in editor is previewing drafts */
export const getPreviewUser = cache(async () => {
  try {
    const p = await payloadClient()
    const requestHeaders = new Headers(await headers())
    requestHeaders.set('DisableAutologin', 'true')
    const { user } = await p.auth({ headers: requestHeaders })
    if (!user || user.collection !== 'users') return null
    if (!(user.roles ?? []).some(role =>
      ['admin', 'editor', 'contributor'].includes(role)
    )) return null
    return user
  } catch {
    return null
  }
})

export const isPreview = cache(async (): Promise<boolean> => {
  try {
    if (!(await draftMode()).isEnabled) return false
    return Boolean(await getPreviewUser())
  } catch {
    return false
  }
})

const published = (draft: boolean): Where | undefined => (draft ? undefined : { _status: { equals: 'published' } })

export const getSettings = cache(async () => {
  const p = await payloadClient()
  return p.findGlobal({ slug: 'site-settings', depth: 1 })
})

/** Switched-on, valid social links only (re-checked here so bad data never reaches the page) */
export const getSocialLinks = cache(async () => {
  const p = await payloadClient()
  return publicSocialLinks(await p.findGlobal({ slug: 'social-media', depth: 0 }))
})

export const getActivePreviewUser = cache(async () => {
  return (await isPreview()) ? await getPreviewUser() : null
})

const privileged = (user: Awaited<ReturnType<typeof getPreviewUser>>) =>
  Boolean(user?.roles?.some(role => role === 'admin' || role === 'editor'))

export const getHomepage = cache(async () => {
  const p = await payloadClient()
  const user = await getActivePreviewUser()
  const draft = privileged(user)
  return p.findGlobal({
    slug: 'homepage', depth: 1, draft,
    overrideAccess: false,
    user: draft ? user ?? undefined : undefined,
  })
})

export const getAboutPage = cache(async () => {
  const p = await payloadClient()
  const user = await getActivePreviewUser()
  const draft = privileged(user)
  return p.findGlobal({
    slug: 'about-page', depth: 1, draft,
    overrideAccess: false,
    user: draft ? user ?? undefined : undefined,
  })
})

export const getServices = cache(async () => {
  const p = await payloadClient()
  const user = await getActivePreviewUser()
  const draft = privileged(user)
  const where: Where = draft
    ? { visible: { equals: true } }
    : { and: [published(false)!, { visible: { equals: true } }] }

  const res = await p.find({
    collection: 'services', where, sort: 'order',
    limit: 50, depth: 1, draft,
    overrideAccess: false,
    user: draft ? user ?? undefined : undefined,
  })
  return res.docs
})

export const getBySlug = cache(async <T extends 'services' | 'projects' | 'case-studies' | 'posts' | 'pages'>(collection: T, slug: string) => {
  const p = await payloadClient()
  const user = await getActivePreviewUser()
  const slugFilter: Where = { slug: { equals: slug } }

  if (user && privileged(user)) {
    const res = await p.find({
      collection, where: slugFilter,
      limit: 1, depth: 2, draft: true,
      overrideAccess: false, user,
    })
    return res.docs[0] ?? null
  }

  if (user && user.roles?.includes('contributor') && collection !== 'pages') {
    const res = await p.find({
      collection,
      where: { and: [
        slugFilter,
        { createdBy: { equals: user.id } },
      ] },
      limit: 1, depth: 2, draft: true,
      overrideAccess: false, user,
    })
    if (res.docs[0]) return res.docs[0]
  }

  const filters: Where[] = [slugFilter, published(false)!]
  if (collection === 'services') {
    filters.push({ visible: { equals: true } })
  }

  const res = await p.find({
    collection, where: { and: filters },
    limit: 1, depth: 2, draft: false,
    overrideAccess: false,
  })
  return res.docs[0] ?? null
})

export const getProjects = cache(async (opts: { featured?: boolean; limit?: number } = {}) => {
  const p = await payloadClient()
  const where: Where = opts.featured ? { and: [published(false)!, { featured: { equals: true } }] } : published(false)!
  const res = await p.find({ collection: 'projects', where, sort: 'order', limit: opts.limit ?? 100, depth: 1 })
  return res.docs
})

export const getCaseStudies = cache(async (limit = 50) => {
  const p = await payloadClient()
  const res = await p.find({ collection: 'case-studies', where: published(false), sort: '-publishedAt', limit, depth: 1 })
  return res.docs
})

export const getPosts = cache(async (opts: { page?: number; limit?: number; category?: string; tag?: string } = {}) => {
  const p = await payloadClient()
  const and: Where[] = [published(false)!]
  if (opts.category) and.push({ categories: { in: [opts.category] } })
  if (opts.tag) and.push({ tags: { in: [opts.tag] } })
  return p.find({ collection: 'posts', where: { and }, sort: '-publishedAt', page: opts.page ?? 1, limit: opts.limit ?? 9, depth: 1 })
})

export const getTaxonomy = cache(async (collection: 'categories' | 'tags', slug: string) => {
  const p = await payloadClient()
  const res = await p.find({ collection, where: { slug: { equals: slug } }, limit: 1 })
  return res.docs[0] ?? null
})

export const getTestimonials = cache(async () => {
  const p = await payloadClient()
  const res = await p.find({ collection: 'testimonials', where: { and: [{ visible: { equals: true } }, { approved: { equals: true } }] }, sort: 'order', limit: 12, depth: 1 })
  return res.docs
})

export const getFaqs = cache(async (homepageOnly = false) => {
  const p = await payloadClient()
  const where: Where = homepageOnly ? { and: [{ visible: { equals: true } }, { showOnHomepage: { equals: true } }] } : { visible: { equals: true } }
  const res = await p.find({ collection: 'faqs', where, sort: 'order', limit: 50 })
  return res.docs
})

export const getIndustries = cache(async () => {
  const p = await payloadClient()
  const res = await p.find({ collection: 'industries', where: { visible: { equals: true } }, sort: 'order', limit: 50 })
  return res.docs
})

/** Slugs for static generation at build time */
export const getSlugs = async (collection: 'services' | 'projects' | 'case-studies' | 'posts' | 'pages' | 'categories' | 'tags') => {
  try {
    const p = await payloadClient()
    const where = ['categories', 'tags'].includes(collection) ? undefined : { _status: { equals: 'published' } }
    const res = await p.find({ collection, where: where as Where, limit: 1000, depth: 0, select: { slug: true } as any, pagination: false })
    return res.docs.map((d: any) => ({ slug: d.slug as string })).filter((d) => d.slug)
  } catch {
    return []
  }
}
