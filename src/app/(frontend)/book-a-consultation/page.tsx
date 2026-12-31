import { LeadPage } from '../lead-page'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600
export const generateMetadata = () =>
  buildMetadata({ title: 'Book a Consultation', description: 'Book a free consultation with MarketMind Labs to discuss your brand, marketing and growth plans by phone, WhatsApp, Google Meet or in person in Vadodara.', path: '/book-a-consultation' })

export default function ConsultationPage() {
  return (
    <LeadPage
      kind="consultation" path="/book-a-consultation" crumb="Book a Consultation" title="Book a" accent="consultation."
      lead="A focused conversation about your business, your audience and the fastest route to growth."
      intro="Pick a date and time that suits you. We'll confirm the slot by phone, WhatsApp or email within one working day."
      points={['30 minutes with our strategy team', 'By phone, WhatsApp, Google Meet or in person in Vadodara', 'Honest advice, with no obligation']}
    />
  )
}
