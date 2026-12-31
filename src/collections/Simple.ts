import type { CollectionConfig } from 'payload'
import { adminOrEditor, visibleOrAuthenticated, publishedOrPrivileged } from '../access'
import { iconOptions, orderField, seoFields, slugField, visibleField } from '../fields'
import { revalidateCollection, revalidateEverythingCollection } from '../hooks/revalidate'
import { previewPath } from '../lib/preview'

export const FAQs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: { useAsTitle: 'question', group: 'Content', defaultColumns: ['question', 'showOnHomepage', 'visible', 'order'] },
  defaultSort: 'order',
  access: { read: visibleOrAuthenticated, create: adminOrEditor, update: adminOrEditor, delete: adminOrEditor },
  hooks: { afterChange: [revalidateEverythingCollection] },
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'textarea', required: true },
    { name: 'showOnHomepage', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    orderField,
    visibleField,
  ],
}

export const Industries: CollectionConfig = {
  slug: 'industries',
  labels: { singular: 'Industry', plural: 'Industries served' },
  admin: { useAsTitle: 'name', group: 'Content', defaultColumns: ['name', 'visible', 'order'] },
  defaultSort: 'order',
  access: { read: visibleOrAuthenticated, create: adminOrEditor, update: adminOrEditor, delete: adminOrEditor },
  hooks: { afterChange: [revalidateEverythingCollection] },
  fields: [
    { name: 'name', type: 'text', required: true },
    slugField('name'),
    { name: 'description', type: 'textarea' },
    { name: 'icon', type: 'select', options: iconOptions, defaultValue: 'grid' },
    orderField,
    visibleField,
  ],
}

/** Simple pages such as Privacy Policy and Terms */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages (legal & simple)' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    description: 'Simple text pages such as the Privacy Policy and Terms of Use.',
    preview: (doc) => previewPath('pages', doc?.slug as string),
  },
  access: { read: publishedOrPrivileged, create: adminOrEditor, update: adminOrEditor, delete: adminOrEditor },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: { afterChange: [revalidateCollection('')] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'intro', type: 'textarea' },
    { name: 'content', type: 'richText', required: true },
    seoFields,
    slugField('title'),
  ],
}
