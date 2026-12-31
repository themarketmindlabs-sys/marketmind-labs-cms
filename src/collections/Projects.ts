import type { CollectionConfig } from 'payload'
import { adminOrEditor, canUpdateContent, canWriteContent, publishedOrOwned } from '../access'
import { createdByField, orderField, preventContributorPublish, seoFields, slugField } from '../fields'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidate'
import { previewPath } from '../lib/preview'

export const projectCategories = [
  { label: 'Branding', value: 'brand' },
  { label: 'Social Media', value: 'social' },
  { label: 'Advertising', value: 'ads' },
  { label: 'Websites', value: 'web' },
  { label: 'Video', value: 'video' },
  { label: 'Events', value: 'events' },
  { label: 'Creative Campaign', value: 'campaign' },
]

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Project', plural: 'Our Work (Portfolio)' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'category', 'featured', '_status'],
    description: 'Portfolio projects shown on the Our Work page and homepage.',
    livePreview: { url: ({ data }) => previewPath('projects', data?.slug) },
    preview: (doc) => previewPath('projects', doc?.slug as string),
  },
  defaultSort: 'order',
  access: { read: publishedOrOwned, create: canWriteContent, update: canUpdateContent, delete: adminOrEditor },
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 20 },
  hooks: {
    beforeChange: [({ req, data }) => preventContributorPublish({ req, data })],
    afterChange: [revalidateCollection('/work')],
    afterDelete: [revalidateCollectionDelete('/work')],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Project',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'category', type: 'select', required: true, options: projectCategories, admin: { width: '50%' } },
                { name: 'industry', type: 'relationship', relationTo: 'industries', admin: { width: '50%' } },
              ],
            },
            { name: 'client', type: 'text', label: 'Client name', admin: { description: 'Only add with the client’s permission. Leave empty to keep it anonymous.' } },
            { name: 'summary', type: 'textarea', required: true, label: 'Short description' },
            { name: 'coverImage', type: 'upload', relationTo: 'media', label: 'Cover image' },
            {
              name: 'objectives',
              type: 'array',
              label: 'Objectives',
              fields: [{ name: 'label', type: 'text', required: true }],
            },
            { name: 'description', type: 'richText', label: 'Full description' },
            {
              name: 'gallery',
              type: 'array',
              label: 'Gallery (images and videos)',
              fields: [{ name: 'media', type: 'upload', relationTo: 'media', required: true }],
            },
            { name: 'videoUrl', type: 'text', label: 'YouTube or Vimeo link (optional)' },
            { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true, label: 'Services used' },
          ],
        },
        { label: 'SEO', fields: [seoFields] },
      ],
    },
    slugField('title'),
    { name: 'featured', type: 'checkbox', label: 'Show on homepage', defaultValue: false, admin: { position: 'sidebar' } },
    orderField,
    createdByField,
  ],
}
