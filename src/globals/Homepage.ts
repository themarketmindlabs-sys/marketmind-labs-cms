import type { GlobalConfig } from 'payload'
import { adminOrEditor, publishedOrPrivileged } from '../access'
import { iconOptions } from '../fields'
import { revalidateEverything } from '../hooks/revalidate'

const cta = (name: string, label: string, defLabel: string, defLink: string) => ({
  name,
  label,
  type: 'group' as const,
  fields: [
    { type: 'row' as const, fields: [
      { name: 'label', type: 'text' as const, defaultValue: defLabel, admin: { width: '50%' } },
      { name: 'link', type: 'text' as const, defaultValue: defLink, admin: { width: '50%' } },
    ] },
  ],
})

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Homepage',
  admin: {
    group: 'Pages',
    description: 'Text on the homepage. Services, projects, FAQs and testimonials come from their own sections.',
    livePreview: { url: () => `${process.env.NEXT_PUBLIC_SERVER_URL || ''}/next/preview?path=/` },
  },
  access: { read: publishedOrPrivileged, update: adminOrEditor },
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateEverything] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            { name: 'heroBadge', type: 'text', label: 'Badge' },
            { name: 'heroLine1', type: 'text', label: 'Headline line 1', required: true },
            { name: 'heroLine2', type: 'text', label: 'Headline line 2 (blue)', required: true },
            { name: 'heroText', type: 'textarea', label: 'Supporting text' },
            cta('heroPrimary', 'Primary button', "Let's Talk", '/contact'),
            cta('heroSecondary', 'Secondary button', 'Explore Our Services', '/services'),
            { name: 'floaters', type: 'array', label: 'Floating labels', maxRows: 3, fields: [{ name: 'label', type: 'text', required: true }] },
            { name: 'marquee', type: 'array', label: 'Scrolling strip', fields: [{ name: 'label', type: 'text', required: true }] },
            { name: 'marqueeLabel', type: 'text', label: 'Text above the scrolling strip' },
          ],
        },
        {
          label: 'Sections',
          fields: [
            { name: 'servicesIntro', type: 'textarea', label: 'Services intro' },
            {
              name: 'about',
              type: 'group',
              fields: [
                { name: 'eyebrow', type: 'text' },
                { name: 'heading', type: 'text' },
                { name: 'headingAccent', type: 'text', label: 'Heading (blue part)' },
                { name: 'paragraphs', type: 'array', fields: [{ name: 'text', type: 'textarea', required: true }] },
              ],
            },
            { name: 'workIntro', type: 'textarea', label: 'Our Work intro' },
            {
              name: 'process',
              type: 'array',
              label: 'Process steps',
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'text', type: 'textarea', required: true },
              ],
            },
            { name: 'processIntro', type: 'textarea' },
            {
              name: 'why',
              type: 'group',
              label: 'Why MarketMind Labs',
              fields: [
                { name: 'heading', type: 'text' },
                { name: 'headingAccent', type: 'text' },
                {
                  name: 'items',
                  type: 'array',
                  fields: [
                    { name: 'title', type: 'text', required: true },
                    { name: 'text', type: 'textarea', required: true },
                    { name: 'icon', type: 'select', options: iconOptions, defaultValue: 'check' },
                  ],
                },
              ],
            },
            { name: 'showTestimonials', type: 'checkbox', defaultValue: true, label: 'Show approved testimonials (if any)' },
            { name: 'showFaqs', type: 'checkbox', defaultValue: true, label: 'Show FAQs (if any)' },
            { name: 'showInsights', type: 'checkbox', defaultValue: true, label: 'Show latest insights (if any)' },
          ],
        },
        {
          label: 'Final CTA',
          fields: [
            { name: 'ctaHeading', type: 'text' },
            { name: 'ctaAccent', type: 'text', label: 'Heading (blue part)' },
            { name: 'ctaText', type: 'textarea' },
            cta('ctaButton', 'Button', "Let's Build Something Great", '/contact'),
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'seoTitle', type: 'text' },
            { name: 'seoDescription', type: 'textarea' },
          ],
        },
      ],
    },
  ],
}
