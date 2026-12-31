import type { Project } from '@/payload-types'
import type { WorkItem } from '@/components/WorkGrid'
import { mediaUrl } from './seo'

export const categoryLabels: Record<string, string> = {
  brand: 'Brand Project', social: 'Social Media Campaign', ads: 'Advertising Creative', web: 'Website Project', video: 'Video Production', events: 'Event & Activation', campaign: 'Creative Campaign',
}

export const toWorkItems = (projects: Project[]): WorkItem[] =>
  projects.map((p) => ({
    id: p.id,
    slug: p.slug || undefined,
    title: p.title,
    category: p.category,
    categoryLabel: categoryLabels[p.category] || p.category,
    summary: p.summary,
    image: p.coverImage && typeof p.coverImage === 'object' && p.coverImage.mimeType?.startsWith('image/') ? { url: mediaUrl(p.coverImage)!, alt: p.coverImage.alt } : null,
  }))

/** Clearly labelled placeholders, shown only until real projects are published */
export const placeholderWork: WorkItem[] = [
  ['brand', 'Brand identity showcase'], ['social', 'Social campaign showcase'], ['ads', 'Ad creative showcase'], ['web', 'Website showcase'], ['campaign', 'Campaign showcase'], ['video', 'Reel & film showcase'], ['events', 'Brand activation showcase'],
].map(([c, t], i) => ({ id: `ph-${i}`, title: t, category: c, categoryLabel: categoryLabels[c], placeholder: true }))
