import type { GlobalConfig } from 'payload'
import { adminOrEditor, publishedOrPrivileged } from '../access'
import { revalidateEverything } from '../hooks/revalidate'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About page',
  admin: { group: 'Pages', livePreview: { url: () => `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/next/preview?path=/about` } },
  access: { read: publishedOrPrivileged, update: adminOrEditor },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateEverything] },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'headingAccent', type: 'text', label: 'Heading (blue part)' },
    { name: 'intro', type: 'textarea' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'story', type: 'richText', label: 'Our story' },
    {
      name: 'values',
      type: 'array',
      label: 'What we stand for',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea', required: true },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      fields: [
        { name: 'title', type: 'text' },
        { name: 'description', type: 'textarea' },
      ],
    },
  ],
}
