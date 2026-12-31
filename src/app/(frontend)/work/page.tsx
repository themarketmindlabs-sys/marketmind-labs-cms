import { getContentVisibility } from '@/lib/content-visibility'
import { PageHero, CtaBand } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { WorkGrid } from '@/components/WorkGrid'
import { getProjects } from '@/lib/payload'
import { buildMetadata, siteUrl } from '@/lib/seo'
import { toWorkItems } from '@/lib/work'

export const revalidate = 3600

export const generateMetadata = async () =>
  buildMetadata({ seo: { noindex: !(await getContentVisibility()).work }, title: 'Our Work: Branding, Social, Ads, Web & Video Projects', description: 'Brand, social media, advertising, website, video and event projects by MarketMind Labs.', path: '/work' })

export default async function WorkPage() {
  const [projects, base] = await Promise.all([getProjects(), siteUrl()])
  const items = toWorkItems(projects)
  return (
    <>
      <PageHero title="Our" accent="Work" lead={projects.length ? 'Brand, social, advertising, web, video and event projects.' : 'A home for our brand, social, advertising, web and video projects. Case studies are being added soon.'} />
      <section className="section work">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Our Work' }]} base={base} />
          {items.length > 0 ? <WorkGrid items={items} /> : <p className="lead">Our portfolio is currently being prepared.</p>}
        </div>
      </section>
      <CtaBand />
    </>
  )
}
