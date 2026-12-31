import type { Field, FieldHook } from 'payload'
import { hasRole } from '../access'

export const slugify = (v: string): string =>
  v
    .toString()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

const formatSlug =
  (fallback: string): FieldHook =>
  ({ value, data, originalDoc }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    const src = data?.[fallback] ?? originalDoc?.[fallback]
    return typeof src === 'string' ? slugify(src) : value
  }

/** URL slug, auto-filled from the title and always cleaned to a-z, 0-9 and hyphens */
export const slugField = (fallback = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  index: true,
  unique: true,
  label: 'URL slug',
  admin: {
    position: 'sidebar',
    description: 'The web address of this page. Leave empty to create it from the title.',
  },
  hooks: { beforeValidate: [formatSlug(fallback)] },
})

/** SEO fields shown in a separate tab */
export const seoFields: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO',
  admin: { description: 'How this page appears in Google and when shared on social media.' },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'SEO title',
      maxLength: 70,
      admin: { description: 'Up to about 60 characters. Leave empty to use the page title.' },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Meta description',
      maxLength: 170,
      admin: { description: 'Up to about 155 characters, shown under the title in search results.' },
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Social sharing image (1200×630)' },
    {
      name: 'canonical',
      type: 'text',
      label: 'Canonical URL (optional)',
      admin: { description: 'Only set this if the same content lives at another address.' },
    },
    { name: 'noindex', type: 'checkbox', label: 'Hide from search engines', defaultValue: false },
  ],
}

/** Display order + visibility, shown in the sidebar */
export const orderField: Field = {
  name: 'order',
  type: 'number',
  defaultValue: 0,
  admin: { position: 'sidebar', description: 'Lower numbers show first.' },
}

export const visibleField: Field = {
  name: 'visible',
  type: 'checkbox',
  defaultValue: true,
  label: 'Show on website',
  admin: { position: 'sidebar' },
}

/** Records who created the item, used for contributor permissions */
export const createdByField: Field = {
  name: 'createdBy',
  type: 'relationship',
  relationTo: 'users',
  admin: { position: 'sidebar', readOnly: true },
  access: {
    create: ({ req }) => hasRole(req, 'admin'),
    update: ({ req }) => hasRole(req, 'admin'),
  },
  hooks: {
    beforeChange: [
      ({ req, operation, value }) => (operation === 'create' && req.user ? req.user.id : value),
    ],
  },
}

/** Contributors can save drafts but cannot publish */
export const preventContributorPublish = ({ req, data }: { req: any; data: any }) => {
  if (data?._status === 'published' && req?.user && !hasRole(req, 'admin', 'editor')) {
    data._status = 'draft'
  }
  return data
}

export const iconOptions = [
  { label: 'Brand / Spark', value: 'spark' },
  { label: 'Target', value: 'target' },
  { label: 'Chart / Growth', value: 'chart' },
  { label: 'Social / Chat', value: 'social' },
  { label: 'Search', value: 'search' },
  { label: 'Website / Browser', value: 'web' },
  { label: 'Video / Camera', value: 'video' },
  { label: 'Event / Calendar', value: 'event' },
  { label: 'Grid / Integrated', value: 'grid' },
  { label: 'Idea / Bulb', value: 'bulb' },
  { label: 'AI / Sparkles', value: 'ai' },
  { label: 'Check', value: 'check' },
  { label: 'Bars', value: 'bars' },
]
