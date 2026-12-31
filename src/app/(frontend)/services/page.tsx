import { ServicesAccordion } from '@/components/ServicesAccordion'
import Link from 'next/link'
import { PageHero, CtaBand } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { getServices } from '@/lib/payload'
import { buildMetadata, siteUrl } from '@/lib/seo'

export const revalidate = 3600

export const generateMetadata = () =>
  buildMetadata({
    title: 'Digital Marketing, Branding & Creative Services',
    description: 'Brand marketing, performance marketing and Meta ads, social media, SEO, website development, video production and events from MarketMind Labs, Vadodara.',
    path: '/services',
  })

export default async function ServicesPage() {
  const [services, base] = await Promise.all([getServices(), siteUrl()])
  return (
    <>
      <PageHero title="Our" accent="Services" lead="From branding and performance marketing to websites, events, digital invitations and business growth consulting. One integrated partner for your business.">
        <div className="hero-actions"><Link href="/contact" className="btn btn-primary">Get a custom plan <span className="btn-arrow" aria-hidden="true">→</span></Link><Link href="/free-marketing-audit" className="btn btn-ghost">Free marketing audit</Link></div>
      </PageHero>
      <section className="section mm-inner-page mm-services-listing">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Services' }]} base={base} />
          <ServicesAccordion services={services.map((s) => ({
            id: s.id,
            slug: s.slug!,
            title: s.title,
            shortLabel: s.shortLabel,
            summary: s.summary,
            features: (s.features || []).map((f) => f.label),
          }))} />
</div>
      </section>
      <CtaBand />
    </>
  )
}
