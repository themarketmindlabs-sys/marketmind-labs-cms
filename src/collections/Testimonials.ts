import type { CollectionConfig, Where } from 'payload'
import { adminOrEditor } from '../access'
import { orderField } from '../fields'
import { revalidateEverythingCollection } from '../hooks/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Testimonial', plural: 'Testimonials' },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'company', 'approved', 'visible'],
    description: 'Real client feedback only. A testimonial is shown on the website only when it is approved by the client and switched on.',
  },
  defaultSort: 'order',
  access: {
    read: ({ req }) => (req.user ? true : ({ and: [{ visible: { equals: true } }, { approved: { equals: true } }] } as Where)),
    create: adminOrEditor,
    update: adminOrEditor,
    delete: adminOrEditor,
  },
  hooks: { afterChange: [revalidateEverythingCollection] },
  fields: [
    { type: 'row', fields: [
      { name: 'name', type: 'text', required: true, admin: { width: '50%' } },
      { name: 'designation', type: 'text', label: 'Designation', admin: { width: '50%' } },
    ] },
    { name: 'company', type: 'text' },
    { name: 'quote', type: 'textarea', required: true, maxLength: 600 },
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Photo (only with permission)' },
    { name: 'rating', type: 'number', min: 1, max: 5, admin: { description: 'Optional. Only if the client gave this rating.' } },
    {
      name: 'approved',
      type: 'checkbox',
      label: 'The client approved this wording for publication',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    { name: 'approvalNote', type: 'text', label: 'Approval record (e.g. "Email from client, 12 Jan 2027")', admin: { position: 'sidebar' } },
    {
      name: 'visible',
      type: 'checkbox',
      label: 'Show on website',
      defaultValue: false,
      admin: { position: 'sidebar' },
      validate: (value: unknown, { siblingData }: { siblingData: any }) =>
        value && !siblingData?.approved ? 'Tick "client approved" before showing a testimonial.' : true,
    },
    orderField,
  ],
}
