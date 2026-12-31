import { getContentVisibility } from '@/lib/content-visibility'
import Link from 'next/link'
import { PageHero, CtaBand } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Media } from '@/components/Media'
import { getCaseStudies } from '@/lib/payload'
import { buildMetadata, siteUrl } from '@/lib/seo'

export const revalidate = 3600

export const generateMetadata = async () =>
  buildMetadata({ seo: { noindex: !(await getContentVisibility()).caseStudies }, title: 'Case Studies', description: 'How MarketMind Labs helps businesses grow: the background, challenge, strategy and verified results behind our projects.', path: '/case-studies' })

export default async function CaseStudiesPage() {
  const [items, base] = await Promise.all([getCaseStudies(), siteUrl()])
  return (
    <>
      <PageHero title="Case" accent="Studies" lead="The story behind the work: the challenge, the strategy and the results we can verify." />
      <section className="section">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Case Studies' }]} base={base} />
          {items.length === 0 ? (
            <div className="empty-state reveal">
              <h2>Case studies are on their way</h2>
              <p>We're documenting recent projects with our clients' permission. In the meantime, we're happy to walk you through relevant work on a call.</p>
              <Link href="/book-a-consultation" className="btn btn-primary">Book a consultation</Link>
            </div>
          ) : (
            <div className="card-grid">
              {items.map((c) => (
                <article key={c.id} className="card glow-card reveal">
                  <div className="card-media">
                    {c.coverImage && typeof c.coverImage === 'object' ? <Media media={c.coverImage} size="card" fill sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 33vw" /> : <div className="work-art art-campaign" aria-hidden="true"><span>↗</span></div>}
                  </div>
                  <div className="card-body">
                    {(c.client || (c.industry && typeof c.industry === 'object')) && <div className="card-meta"><span className="tag">{c.client || (c.industry as any)?.name}</span></div>}
                    <h2><Link href={`/case-studies/${c.slug}`} className="card-link">{c.title}</Link></h2>
                    <p>{c.summary}</p>
                    <span className="text-link" aria-hidden="true">Read case study →</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <CtaBand />
    </>
  )
}
