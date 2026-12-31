import { getContentVisibility } from '@/lib/content-visibility'
import { PageHero, CtaBand } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { getPosts } from '@/lib/payload'
import { buildMetadata, siteUrl } from '@/lib/seo'
import { PostListing } from './listing'

export const revalidate = 3600
type Props = { searchParams: Promise<{ page?: string }> }

export async function generateMetadata({ searchParams }: Props) {
  const page = Number((await searchParams).page) || 1
  return buildMetadata({
    seo: { noindex: !(await getContentVisibility()).insights },
    title: page > 1 ? `Insights – Page ${page}` : 'Insights: Digital Marketing, Branding & Growth',
    description: 'Practical articles on branding, Meta ads, lead generation, social media, SEO and websites from the MarketMind Labs team.',
    path: page > 1 ? `/insights?page=${page}` : '/insights',
  })
}

export default async function InsightsPage({ searchParams }: Props) {
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const [result, base] = await Promise.all([getPosts({ page }), siteUrl()])
  return (
    <>
      <PageHero title="Insights" lead="Ideas, playbooks and lessons on building brands and growing businesses." />
      <section className="section">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Insights' }]} base={base} />
          <PostListing result={result} basePath="/insights" />
        </div>
      </section>
      <CtaBand />
    </>
  )
}
