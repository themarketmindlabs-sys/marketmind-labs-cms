import type { CollectionConfig, Where } from 'payload'
import { adminOrEditor, canUpdateContent, canWriteContent, hasRole } from '../access'
import { createdByField, iconOptions, orderField, preventContributorPublish, seoFields, slugField, visibleField } from '../fields'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidate'
import { previewPath } from '../lib/preview'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Service', plural: 'Services' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'order', 'visible', '_status'],
    description: 'Services listed on the homepage and Services page. Each one also gets its own page.',
    livePreview: { url: ({ data }) => previewPath('services', data?.slug) },
    preview: (doc) => previewPath('services', doc?.slug as string),
  },
  defaultSort: 'order',
  access: {
    read: ({ req }): boolean | Where => {
      if (hasRole(req, 'admin', 'editor')) return true

      const publicContent: Where = {
        and: [
          { _status: { equals: 'published' } },
          { visible: { equals: true } },
        ],
      }

      if (hasRole(req, 'contributor') && req.user) {
        return {
          or: [
            publicContent,
            { createdBy: { equals: req.user.id } },
          ],
        }
      }

      return publicContent
    },
    create: canWriteContent,
    update: canUpdateContent,
    delete: adminOrEditor,
  },
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 20 },
  hooks: {
    beforeChange: [({ req, data }) => preventContributorPublish({ req, data })],
    afterChange: [revalidateCollection('/services', ['/contact', '/free-marketing-audit', '/book-a-consultation'])],
    afterDelete: [revalidateCollectionDelete('/services')],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            { name: 'shortLabel', type: 'text', label: 'Short label (for filter pills)', admin: { description: 'e.g. "SEO" or "Branding". Leave empty to use the title.' } },
            { name: 'summary', type: 'textarea', required: true, label: 'Summary', admin: { description: 'One or two sentences shown in the services list.' } },
            {
              name: 'features',
              type: 'array',
              label: 'What is included',
              labels: { singular: 'Item', plural: 'Items' },
              fields: [{ name: 'label', type: 'text', required: true }],
            },
            { name: 'icon', type: 'select', options: iconOptions, defaultValue: 'spark' },
            { name: 'image', type: 'upload', relationTo: 'media', label: 'Service image (optional)' },
            { name: 'body', type: 'richText', label: 'Service page content' },
            { name: 'faqs', type: 'relationship', relationTo: 'faqs', hasMany: true, label: 'FAQs for this service' },
          ],
        },
        { label: 'SEO', fields: [seoFields] },
      ],
    },
    slugField('title'),
    orderField,
    visibleField,
    createdByField,
  ],
}
