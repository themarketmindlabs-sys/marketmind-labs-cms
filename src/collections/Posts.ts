import type { CollectionConfig } from 'payload'
import { adminOrEditor, canUpdateContent, canWriteContent, publishedOrOwned } from '../access'
import { createdByField, preventContributorPublish, seoFields, slugField } from '../fields'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidate'
import { previewPath } from '../lib/preview'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Insight / Blog post', plural: 'Insights / Blog' },
  admin: {
    useAsTitle: 'title',
    group: 'Insights (Blog)',
    defaultColumns: ['title', 'categories', '_status', 'publishedAt', 'updatedAt'],
    description: 'Articles shown on the Insights page. Save a draft, preview it, then publish now or schedule a date.',
    livePreview: { url: ({ data }) => previewPath('posts', data?.slug) },
    preview: (doc) => previewPath('posts', doc?.slug as string),
  },
  access: {
    read: publishedOrOwned,
    create: canWriteContent,
    update: canUpdateContent,
    delete: adminOrEditor,
  },
  versions: {
    drafts: { autosave: { interval: 1500 }, schedulePublish: true },
    maxPerDoc: 30,
  },
  hooks: {
    beforeChange: [({ req, data }) => preventContributorPublish({ req, data })],
    afterChange: [revalidateCollection('/insights')],
    afterDelete: [revalidateCollectionDelete('/insights')],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'excerpt', type: 'textarea', label: 'Short description', maxLength: 300, admin: { description: 'Shown on the Insights listing and used as the meta description if none is set.' } },
            { name: 'featuredImage', type: 'upload', relationTo: 'media', label: 'Featured image' },
            { name: 'content', type: 'richText', required: true },
          ],
        },
        { label: 'SEO', fields: [seoFields] },
      ],
    },
    slugField('title'),
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Publish date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
      hooks: {
        beforeChange: [({ siblingData, value }) => (siblingData?._status === 'published' && !value ? new Date().toISOString() : value)],
      },
    },
    { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true, admin: { position: 'sidebar' } },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true, admin: { position: 'sidebar' } },
    { name: 'authorName', type: 'text', label: 'Author (shown on article)', defaultValue: 'MarketMind Labs', admin: { position: 'sidebar' } },
    createdByField,
  ],
}
