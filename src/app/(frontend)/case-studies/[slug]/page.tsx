import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero, CtaBand } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RichText } from '@/components/RichText'
import { Media } from '@/components/Media'
import { JsonLd } from '@/components/JsonLd'
import { getBySlug, getSlugs } from '@/lib/payload'
import { buildMetadata, siteUrl } from '@/lib/seo'

export const revalidate = 3600
export const dynamicParams = true
export const generateStaticParams = () => getSlugs('case-studies')
type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const c = await getBySlug('case-studies', slug)
  if (!c) return {}
  return buildMetadata({ title: c.title, description: c.summary, path: `/case-studies/${c.slug}`, image: c.coverImage, seo: c.seo, type: 'article', publishedTime: c.publishedAt })
}

const sections = [['background', 'Background'], ['challenge', 'The challenge'], ['strategy', 'Our strategy'], ['solution', 'The solution']] as const

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params
  const [c, base] = await Promise.all([getBySlug('case-studies', slug), siteUrl()])
  if (!c) notFound()
  // Only results marked as verified are ever shown publicly
  const outcomes = (c.outcomes || []).filter((o) => o.verified)
  return (
    <>
      <PageHero eyebrow="Case study" title={c.title} lead={c.summary}>
        <div className="page-hero-meta">
          {c.client && <span>Client: {c.client}</span>}
          {c.industry && typeof c.industry === 'object' && <span>Industry: {c.industry.name}</span>}
        </div>
      </PageHero>
      <section className="section">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Case Studies', href: '/case-studies' }, { label: c.title }]} base={base} />
          <div className="detail-grid">
            <div>
              {c.coverImage && typeof c.coverImage === 'object' && <div className="article-cover"><Media media={c.coverImage} size="wide" fill priority sizes="(max-width: 1080px) 100vw, 800px" /></div>}
              {outcomes.length > 0 && (
                <div className="outcomes" aria-label="Results">
                  {outcomes.map((o) => <div className="outcome reveal" key={o.id}><strong className="accent">{o.value}</strong><span>{o.label}</span></div>)}
                </div>
              )}
              {sections.map(([k, label]) => c[k] ? (
                <section key={k} className="story-section"><h2>{label}</h2><RichText data={c[k]} /></section>
              ) : null)}
              {!!c.gallery?.length && <div className="gallery">{c.gallery.map((g) => <div key={g.id}><Media media={g.media} size="wide" sizes="(max-width: 640px) 100vw, 50vw" /></div>)}</div>}
            </div>
            <aside className="detail-aside">
              {!!c.services?.length && <div className="aside-card"><h2>Services</h2><ul className="aside-list">{c.services.map((s) => typeof s === 'object' && <li key={s.id}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>)}</ul></div>}
              {c.relatedProject && typeof c.relatedProject === 'object' && <div className="aside-card"><h2>Related project</h2><Link className="text-link" href={`/work/${c.relatedProject.slug}`}>{c.relatedProject.title} →</Link></div>}
              <div className="aside-card"><h2>Have a similar challenge?</h2><Link href="/free-marketing-audit" className="btn btn-primary">Get a free audit</Link></div>
            </aside>
          </div>
        </div>
      </section>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: c.title, description: c.summary, datePublished: c.publishedAt, dateModified: c.updatedAt, url: `${base}/case-studies/${c.slug}`, publisher: { '@id': `${base}/#organization` }, author: { '@id': `${base}/#organization` } }} />
      <CtaBand />
    </>
  )
}
