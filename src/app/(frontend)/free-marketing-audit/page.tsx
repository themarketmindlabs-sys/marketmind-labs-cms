import { LeadPage } from '../lead-page'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600
export const generateMetadata = () =>
  buildMetadata({ title: 'Free Marketing Audit', description: 'Get a free review of your website, social media, ads and search visibility from MarketMind Labs, with clear next steps for growth.', path: '/free-marketing-audit' })

export default function AuditPage() {
  return (
    <LeadPage
      kind="audit" path="/free-marketing-audit" crumb="Free Marketing Audit" title="Free marketing" accent="audit."
      lead="Find out what's working, what isn't and where your next customers will come from. No cost and no obligation."
      intro="Share your website or main social profile and we'll review your digital presence and send back practical recommendations."
      points={['Website and landing page review', 'Social media presence and content', 'Google Business Profile and local search', 'Ads and lead generation opportunities', 'Clear, prioritised next steps']}
    />
  )
}
