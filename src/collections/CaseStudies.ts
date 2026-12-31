import type { CollectionConfig } from 'payload'
import { adminOrEditor, canUpdateContent, canWriteContent, publishedOrOwned } from '../access'
import { createdByField, orderField, preventContributorPublish, seoFields, slugField } from '../fields'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidate'
import { previewPath } from '../lib/preview'

export const CaseStudies: CollectionConfig = {
  slug: 'case-studies',
  labels: { singular: 'Case study', plural: 'Case studies' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'client', '_status', 'updatedAt'],
    description: 'In-depth project stories. Only results marked as verified are shown on the website.',
    livePreview: { url: ({ data }) => previewPath('case-studies', data?.slug) },
    preview: (doc) => previewPath('case-studies', doc?.slug as string),
  },
  defaultSort: 'order',
  access: { read: publishedOrOwned, create: canWriteContent, update: canUpdateContent, delete: adminOrEditor },
  versions: { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 20 },
  hooks: {
    beforeChange: [({ req, data }) => preventContributorPublish({ req, data })],
    afterChange: [revalidateCollection('/case-studies')],
    afterDelete: [revalidateCollectionDelete('/case-studies')],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'client', type: 'text', label: 'Client name (with permission)', admin: { width: '50%' } },
                { name: 'industry', type: 'relationship', relationTo: 'industries', admin: { width: '50%' } },
              ],
            },
            { name: 'summary', type: 'textarea', required: true, label: 'Short summary' },
            { name: 'coverImage', type: 'upload', relationTo: 'media' },
            { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true },
          ],
        },
        {
          label: 'Story',
          fields: [
            { name: 'background', type: 'richText', label: 'Background' },
            { name: 'challenge', type: 'richText', label: 'Challenge' },
            { name: 'strategy', type: 'richText', label: 'Strategy' },
            { name: 'solution', type: 'richText', label: 'Solution' },
          ],
        },
        {
          label: 'Results',
          fields: [
            {
              name: 'outcomes',
              type: 'array',
              label: 'Outcomes',
              admin: { description: 'Add real, measured results only. Results are hidden on the website until "Verified" is ticked.' },
              fields: [
                { type: 'row', fields: [
                  { name: 'value', type: 'text', required: true, label: 'Figure (e.g. 3.2x)', admin: { width: '30%' } },
                  { name: 'label', type: 'text', required: true, label: 'What it measures', admin: { width: '70%' } },
                ] },
                { name: 'source', type: 'text', label: 'Source / how it was measured (internal note)' },
                { name: 'verified', type: 'checkbox', label: 'Verified with client data', defaultValue: false },
              ],
            },
            {
              name: 'gallery',
              type: 'array',
              label: 'Images and videos',
              fields: [{ name: 'media', type: 'upload', relationTo: 'media', required: true }],
            },
            { name: 'relatedProject', type: 'relationship', relationTo: 'projects' },
          ],
        },
        { label: 'SEO', fields: [seoFields] },
      ],
    },
    slugField('title'),
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' }, hooks: { beforeChange: [({ siblingData, value }) => (siblingData?._status === 'published' && !value ? new Date().toISOString() : value)] } },
    orderField,
    createdByField,
  ],
}
