import { notFound } from 'next/navigation'
import { PageHero } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RichText } from '@/components/RichText'
import { LegalDocument } from '@/components/LegalDocument'
import { getBySlug, getSlugs } from '@/lib/payload'
import { buildMetadata, siteUrl } from '@/lib/seo'
import { formatDate } from '@/lib/format'

export const revalidate = 3600
export const dynamicParams = true
export const generateStaticParams = () => getSlugs('pages')
type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const p = await getBySlug('pages', slug)
  if (!p) return {}
  return buildMetadata({ title: p.title, description: p.intro, path: `/${p.slug}`, seo: p.seo })
}

export default async function SimplePage({ params }: Props) {
  const { slug } = await params
  const [p, base] = await Promise.all([getBySlug('pages', slug), siteUrl()])
  if (!p) notFound()

  if (slug === 'privacy-policy' || slug === 'terms') {
    return (
      <>
        <PageHero title={p.title} lead={p.intro} />
        <LegalDocument
          title={p.title}
          content={p.content}
          base={base}
          updated={formatDate(p.updatedAt)}
        />
      </>
    )
  }

  return (
    <>
      <PageHero title={p.title} lead={p.intro} />
      <section className="section">
        <div className="container">
          <Breadcrumbs items={[{ label: p.title }]} base={base} />
          <p className="ci-label" style={{ marginBottom: '1.5rem' }}>Last updated: {formatDate(p.updatedAt)}</p>
          <RichText data={p.content} />
        </div>
      </section>
    </>
  )
}
