import type { CollectionConfig } from 'payload'
import { adminOnly, adminOrEditor } from '../access'

/**
 * Leads from the Contact, Free Marketing Audit and Consultation forms.
 * The public can never read or edit these; new ones are only created by the
 * server-side form handler (src/app/(frontend)/api/enquiry/route.ts).
 */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'name',
    group: 'Leads',
    defaultColumns: ['name', 'type', 'service', 'status', 'createdAt'],
    description: 'Every form submission from the website. Update the status as you follow up.',
    listSearchableFields: ['name', 'email', 'phone', 'company'],
  },
  defaultSort: '-createdAt',
  access: { read: adminOrEditor, create: () => false, update: adminOrEditor, delete: adminOnly },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          admin: { width: '50%', readOnly: true },
          options: [
            { label: 'Contact enquiry', value: 'contact' },
            { label: 'Free marketing audit', value: 'audit' },
            { label: 'Consultation booking', value: 'consultation' },
          ],
        },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'new',
          admin: { width: '50%' },
          options: [
            { label: 'New', value: 'new' },
            { label: 'Contacted', value: 'contacted' },
            { label: 'Qualified', value: 'qualified' },
            { label: 'Won', value: 'won' },
            { label: 'Closed / not a fit', value: 'closed' },
            { label: 'Spam', value: 'spam' },
          ],
        },
      ],
    },
    { type: 'row', fields: [
      { name: 'name', type: 'text', required: true, admin: { width: '50%', readOnly: true } },
      { name: 'company', type: 'text', label: 'Business', admin: { width: '50%', readOnly: true } },
    ] },
    { type: 'row', fields: [
      { name: 'email', type: 'email', required: true, admin: { width: '50%', readOnly: true } },
      { name: 'phone', type: 'text', required: true, admin: { width: '50%', readOnly: true } },
    ] },
    { name: 'service', type: 'text', admin: { readOnly: true } },
    { name: 'website', type: 'text', label: 'Website / social profile', admin: { readOnly: true } },
    { name: 'goals', type: 'textarea', label: 'Goals / challenge', admin: { readOnly: true } },
    { type: 'row', fields: [
      { name: 'preferredDate', type: 'text', label: 'Preferred date', admin: { width: '33%', readOnly: true } },
      { name: 'preferredTime', type: 'text', label: 'Preferred time', admin: { width: '33%', readOnly: true } },
      { name: 'meetingMode', type: 'text', label: 'Meeting mode', admin: { width: '33%', readOnly: true } },
    ] },
    { name: 'message', type: 'textarea', admin: { readOnly: true } },
    { name: 'notes', type: 'textarea', label: 'Internal notes', admin: { description: 'Only visible to your team.' } },
    { name: 'sourcePage', type: 'text', admin: { position: 'sidebar', readOnly: true } },
    { name: 'ipHash', type: 'text', admin: { hidden: true }, index: true },
    { name: 'emailSent', type: 'checkbox', admin: { position: 'sidebar', readOnly: true } },
  ],
}
