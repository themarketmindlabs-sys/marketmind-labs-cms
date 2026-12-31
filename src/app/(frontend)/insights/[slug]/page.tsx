import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHero, CtaBand, PostCard } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RichText } from '@/components/RichText'
import { Media } from '@/components/Media'
import { JsonLd } from '@/components/JsonLd'
import { getBySlug, getPosts, getSlugs } from '@/lib/payload'
import { absolute, buildMetadata, mediaUrl, siteUrl } from '@/lib/seo'
import { formatDate, readingTime } from '@/lib/format'
import type { Category, Tag } from '@/payload-types'

export const revalidate = 3600
export const dynamicParams = true
export const generateStaticParams = () => getSlugs('posts')
type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const p = await getBySlug('posts', slug)
  if (!p) return {}
  return buildMetadata({ title: p.title, description: p.excerpt, path: `/insights/${p.slug}`, image: p.featuredImage, seo: p.seo, type: 'article', publishedTime: p.publishedAt })
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const [p, base] = await Promise.all([getBySlug('posts', slug), siteUrl()])
  if (!p) notFound()
  const cats = (p.categories || []).filter((c): c is Category => typeof c === 'object')
  const tags = (p.tags || []).filter((t): t is Tag => typeof t === 'object')
  const related = (await getPosts({ limit: 4, category: cats[0] ? String(cats[0].id) : undefined })).docs.filter((x) => x.id !== p.id).slice(0, 3)

  return (
    <>
      <PageHero eyebrow={cats[0]?.title || 'Insight'} title={p.title} lead={p.excerpt}>
        <div className="page-hero-meta">
          {p.publishedAt && <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>}
          <span>{readingTime(p.content)} min read</span>
          {p.authorName && <span>By {p.authorName}</span>}
        </div>
      </PageHero>
      <section className="section">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Insights', href: '/insights' }, ...(cats[0] ? [{ label: cats[0].title, href: `/insights/category/${cats[0].slug}` }] : []), { label: p.title }]} base={base} />
          <article style={{ maxWidth: 820 }}>
            {p.featuredImage && typeof p.featuredImage === 'object' && <div className="article-cover"><Media media={p.featuredImage} size="wide" fill priority sizes="(max-width: 900px) 100vw, 820px" /></div>}
            <RichText data={p.content} />
            {(cats.length > 0 || tags.length > 0) && (
              <div className="pill-row" aria-label="Topics">
                {cats.map((c) => <Link key={`c${c.id}`} className="pill" href={`/insights/category/${c.slug}`}>{c.title}</Link>)}
                {tags.map((t) => <Link key={`t${t.id}`} className="pill" href={`/insights/tag/${t.slug}`}>#{t.title}</Link>)}
              </div>
            )}
          </article>
          {related.length > 0 && (
            <div className="related">
              <h2>Keep reading</h2>
              <div className="card-grid">{related.map((r) => <PostCard key={r.id} post={r} />)}</div>
            </div>
          )}
        </div>
      </section>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: p.title,
          description: p.excerpt,
          datePublished: p.publishedAt,
          dateModified: p.updatedAt,
          mainEntityOfPage: `${base}/insights/${p.slug}`,
          image: absolute(base, mediaUrl(p.featuredImage, 'og')) || undefined,
          author: { '@type': 'Organization', name: p.authorName || 'MarketMind Labs' },
          publisher: { '@id': `${base}/#organization` },
        }}
      />
      <CtaBand />
    </>
  )
}
