import type { Field, GlobalConfig } from 'payload'
import { adminOrEditor } from '../access'
import { revalidateEverything } from '../hooks/revalidate'
import { SOCIAL_PLATFORMS, checkSocialUrl, normaliseSocialUrl } from '../lib/social'

/** One collapsible block per platform, generated from the platform list in src/lib/social.ts */
const platformFields: Field[] = SOCIAL_PLATFORMS.map((p) => ({
  type: 'collapsible',
  label: p.label,
  admin: { initCollapsed: false },
  fields: [
    {
      name: p.key,
      type: 'group',
      label: false,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'url',
              type: 'text',
              label: `${p.label} URL`,
              maxLength: 300,
              admin: { width: '75%', placeholder: p.example, description: `Paste the full address of the official MarketMind Labs ${p.label} page, for example ${p.example}` },
              hooks: { beforeValidate: [({ value }) => normaliseSocialUrl(value) || null] },
              validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
                const v = normaliseSocialUrl(value)
                if (siblingData?.enabled && !v) return `Add the ${p.label} URL, or switch it off.`
                return checkSocialUrl(p, v) ?? true
              },
            },
            {
              name: 'enabled',
              type: 'checkbox',
              label: 'Show on website',
              defaultValue: false,
              admin: { width: '25%', style: { alignSelf: 'center' } },
            },
          ],
        },
      ],
    },
  ],
}))

export const SocialMedia: GlobalConfig = {
  slug: 'social-media',
  label: 'Social Media',
  admin: {
    group: 'Settings',
    description:
      'Official MarketMind Labs social media accounts. An icon appears in the footer, on the Contact page and on the About page only when its platform is switched on and has a valid link. Changes go live within seconds.',
  },
  access: { read: () => true, update: adminOrEditor },
  hooks: { afterChange: [revalidateEverything] },
  fields: platformFields,
}
