import { LeadPage } from '../lead-page'
import { buildMetadata } from '@/lib/seo'

export const generateMetadata = () =>
  buildMetadata({ title: 'Contact MarketMind Labs', description: 'Talk to MarketMind Labs, a digital marketing and creative agency in Vadodara. Email, call, WhatsApp or send an enquiry.', path: '/contact' })

type Props = { searchParams: Promise<{ service?: string }> }

export default async function ContactPage({ searchParams }: Props) {
  const { service } = await searchParams
  return (
    <LeadPage
      kind="contact" path="/contact" crumb="Contact" title="Let's talk about" accent="your growth."
      lead="Tell us about your business and what you want to achieve. Every plan we build is customised, so we'll come back with ideas that fit your goals."
      intro="Send an enquiry and we'll reply within one working day. Prefer to chat? WhatsApp or call us directly."
      defaultService={typeof service === 'string' ? service.slice(0, 80) : undefined}
    />
  )
}
