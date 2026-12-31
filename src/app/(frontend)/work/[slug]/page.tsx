import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero, CtaBand } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RichText } from '@/components/RichText'
import { Media } from '@/components/Media'
import { JsonLd } from '@/components/JsonLd'
import { getBySlug, getSlugs } from '@/lib/payload'
import { buildMetadata, mediaUrl, siteUrl } from '@/lib/seo'
import { categoryLabels } from '@/lib/work'
import { videoEmbed } from '@/lib/video'

export const revalidate = 3600
export const dynamicParams = true
export const generateStaticParams = () => getSlugs('projects')
type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const p = await getBySlug('projects', slug)
  if (!p) return {}
  return buildMetadata({ title: p.title, description: p.summary, path: `/work/${p.slug}`, image: p.coverImage, seo: p.seo })
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const [p, base] = await Promise.all([getBySlug('projects', slug), siteUrl()])
  if (!p) notFound()
  const embed = videoEmbed(p.videoUrl)
  const industry = p.industry && typeof p.industry === 'object' ? p.industry.name : null
  return (
    <>
      <PageHero eyebrow={categoryLabels[p.category]} title={p.title} lead={p.summary}>
        <div className="page-hero-meta">
          {p.client && <span>Client: {p.client}</span>}
          {industry && <span>Industry: {industry}</span>}
        </div>
      </PageHero>
      <section className="section">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Our Work', href: '/work' }, { label: p.title }]} base={base} />
          <div className="detail-grid">
            <div>
              {p.coverImage && typeof p.coverImage === 'object' && <div className="article-cover project-cover"><Media media={p.coverImage} size="original" priority sizes="(max-width: 1080px) 100vw, 800px" /></div>}
              {p.description && <RichText data={p.description} />}
              {embed && <div className="video-embed"><iframe src={embed} title={`${p.title} video`} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen /></div>}
              {!!p.gallery?.length && <div className="gallery">{p.gallery.map((g) => <div key={g.id}><Media media={g.media} size="original" sizes="(max-width: 640px) 100vw, 50vw" /></div>)}</div>}
            </div>
            <aside className="detail-aside">
              {!!p.objectives?.length && <div className="aside-card"><h2>Objectives</h2><ul className="aside-list">{p.objectives.map((o) => <li key={o.id}>{o.label}</li>)}</ul></div>}
              {!!p.services?.length && (
                <div className="aside-card"><h2>Services</h2><ul className="aside-list">{p.services.map((s) => typeof s === 'object' && <li key={s.id}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>)}</ul></div>
              )}
              <div className="aside-card"><h2>Want results like this?</h2><Link href="/contact" className="btn btn-primary">Start a project</Link></div>
            </aside>
          </div>
        </div>
      </section>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, description: p.summary, url: `${base}/work/${p.slug}`, image: mediaUrl(p.coverImage, 'og') ? `${mediaUrl(p.coverImage, 'og')!.startsWith('http') ? '' : base}${mediaUrl(p.coverImage, 'og')}` : undefined, creator: { '@id': `${base}/#organization` } }} />
      <CtaBand />
    </>
  )
}
