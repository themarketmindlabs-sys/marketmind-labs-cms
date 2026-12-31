import type { GlobalConfig } from 'payload'
import { adminOnly, adminOrEditor } from '../access'
import { revalidateEverything } from '../hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings', description: 'Contact details, banner and default SEO used across the whole website.' },
  access: { read: () => true, update: adminOrEditor },
  hooks: { afterChange: [revalidateEverything] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            { name: 'businessName', type: 'text', defaultValue: 'MarketMind Labs', required: true },
            { name: 'tagline', type: 'text', defaultValue: 'Strategy / Creativity / Growth' },
            { name: 'email', type: 'email', required: true },
            {
              name: 'phones',
              type: 'array',
              fields: [{ name: 'number', type: 'text', required: true, admin: { description: 'International format, e.g. +91 63534 61643' } }],
            },
            {
              name: 'whatsapp',
              type: 'text',
              label: 'WhatsApp number',
              admin: { description: 'International format without spaces or +, e.g. 916353461643' },
              validate: (v: unknown) => (!v || /^\d{10,15}$/.test(String(v)) ? true : 'Use digits only, with country code, e.g. 916353461643'),
            },
            { name: 'whatsappMessage', type: 'text', defaultValue: "Hi MarketMind Labs, I'd like to discuss a project." },
            {
              type: 'group',
              name: 'address',
              fields: [
                { name: 'locality', type: 'text', defaultValue: 'Vadodara' },
                { name: 'region', type: 'text', defaultValue: 'Gujarat' },
                { name: 'postalCode', type: 'text', defaultValue: '390001' },
                { name: 'country', type: 'text', defaultValue: 'India' },
              ],
            },
            {
              name: 'notificationEmails',
              type: 'text',
              label: 'Send new enquiry alerts to',
              admin: {
                description: 'One or more emails separated by commas. Leave empty to use the email above.',
              },
              access: {
                read: ({ req }) => !!(req.user as any)?.roles?.includes('admin'),
                update: ({ req }) => !!(req.user as any)?.roles?.includes('admin'),
              },
            },
          ],
        },
        {
          label: 'Banner & CTAs',
          fields: [
            {
              name: 'banner',
              type: 'group',
              label: 'Announcement banner',
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: false },
                { name: 'text', type: 'text' },
                { name: 'linkLabel', type: 'text' },
                { name: 'linkUrl', type: 'text' },
              ],
            },
            { name: 'headerCtaLabel', type: 'text', defaultValue: 'Get Started' },
            { name: 'headerCtaLink', type: 'text', defaultValue: '/contact' },
          ],
        },
        {
          label: 'Default SEO',
          fields: [
            { name: 'siteUrl', type: 'text', label: 'Website address', defaultValue: 'https://marketmindlabs.in', admin: { description: 'Used for canonical links and the sitemap. No trailing slash.' } },
            { name: 'titleSuffix', type: 'text', defaultValue: ' | MarketMind Labs' },
            { name: 'defaultTitle', type: 'text', defaultValue: 'MarketMind Labs | Digital Marketing & Creative Agency in Vadodara, India' },
            { name: 'defaultDescription', type: 'textarea' },
            { name: 'ogImage', type: 'upload', relationTo: 'media', label: 'Default social sharing image' },
            { name: 'allowIndexing', type: 'checkbox', defaultValue: true, label: 'Allow search engines to index the website', access: { update: ({ req }) => !!(req.user as any)?.roles?.includes('admin') } },
          ],
        },
      ],
    },
  ],
}
