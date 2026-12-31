import { notFound } from 'next/navigation'
import { PageHero, CtaBand } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { getPosts, getTaxonomy } from '@/lib/payload'
import { buildMetadata, siteUrl } from '@/lib/seo'
import { PostListing } from '../../listing'

// Uses ?page= for pagination, so it renders per request (fast: same-process database queries)
export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const t = await getTaxonomy('categories', slug)
  if (!t) return {}
  return buildMetadata({ title: `${t.title} – Insights`, description: `Articles about ${t.title} from MarketMind Labs.`, path: `/insights/category/${t.slug}` })
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const t = await getTaxonomy('categories', slug)
  if (!t) notFound()
  const [result, base] = await Promise.all([getPosts({ page, category: String(t.id) }), siteUrl()])
  return (
    <>
      <PageHero eyebrow="Category" title={t.title} />
      <section className="section">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Insights', href: '/insights' }, { label: t.title }]} base={base} />
          <PostListing result={result} basePath={`/insights/category/${t.slug}`} />
        </div>
      </section>
      <CtaBand />
    </>
  )
}
