import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FaqList, faqJsonLd } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RichText } from '@/components/RichText'
import { Media } from '@/components/Media'
import { Icon } from '@/components/Icon'
import { JsonLd } from '@/components/JsonLd'
import { getBySlug, getServices, getSettings, getSlugs } from '@/lib/payload'
import { buildMetadata, siteUrl } from '@/lib/seo'
import type { Faq } from '@/payload-types'
import './service-detail.css'

export const revalidate = 3600
export const dynamicParams = true
export const generateStaticParams = () => getSlugs('services')

type Props = {
  params: Promise<{ slug: string }>
}

type ContentNode = {
  type?: string
  tag?: string
  children?: ContentNode[]
  [key: string]: unknown
}

function groupContent(data: unknown): unknown[] {
  if (!data || typeof data !== 'object') return []

  const state = data as {
    root?: ContentNode
  }

  if (!state.root || !Array.isArray(state.root.children)) {
    return [data]
  }

  const groups: ContentNode[][] = []
  let current: ContentNode[] = []

  for (const node of state.root.children) {
    if (
      node.type === 'heading' &&
      node.tag === 'h2' &&
      current.length
    ) {
      groups.push(current)
      current = []
    }

    current.push(node)
  }

  if (current.length) groups.push(current)

  return groups.map(children => ({
    ...state,
    root: {
      ...state.root,
      children,
    },
  }))
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const s = await getBySlug('services', slug)

  if (!s) return {}

  return buildMetadata({
    title: s.title,
    description: s.summary,
    path: `/services/${s.slug}`,
    image: s.image,
    seo: s.seo,
  })
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params

  const [s, all, settings, base] = await Promise.all([
    getBySlug('services', slug),
    getServices(),
    getSettings(),
    siteUrl(),
  ])

  if (!s) notFound()

  const faqs = (s.faqs || []).filter(
    (f): f is Faq => typeof f === 'object' && !!f?.visible
  )

  const others = all
    .filter(o => o.id !== s.id)
    .slice(0, 3)

  const sections = groupContent(s.body)
  const features = s.features || []
  const enquiry = `/contact?service=${encodeURIComponent(s.title)}`
  const audit = '/free-marketing-audit'

  return (
    <div className="svc-page">

      <section className="svc-hero">
        <div className="container">

          <Breadcrumbs
            items={[
              { label: 'Services', href: '/services' },
              { label: s.title },
            ]}
            base={base}
          />

          <div className="svc-hero-grid">
            <div className="svc-hero-copy">

              <p className="svc-kicker">
                Strategy / Creativity / Growth
              </p>

              <h1>{s.title}</h1>

              <p className="svc-lead">{s.summary}</p>

              <div className="svc-actions">
                <Link href={audit} className="btn btn-primary">
                  Get a Free Marketing Audit
                  <span aria-hidden="true">&rarr;</span>
                </Link>

                <Link href={enquiry} className="btn btn-ghost">
                  Discuss Your Project
                </Link>
              </div>

              <p className="svc-location">
                Based in Vadodara. Serving businesses across India.
              </p>

            </div>

            <div className="svc-visual">

              {s.image && typeof s.image === 'object' ? (
                <div className="svc-image">
                  <Media
                    media={s.image}
                    size="original"
                    priority
                    sizes="(max-width: 900px) 100vw, 540px"
                  />
                </div>
              ) : (
                <div className="svc-art" aria-hidden="true">

                  <div className="svc-orbit svc-orbit-one" />
                  <div className="svc-orbit svc-orbit-two" />
                  <div className="svc-orbit svc-orbit-three" />

                  <div className="svc-art-core">
                    <Icon name={s.icon} size={76} />
                  </div>

                  <span className="svc-art-tag svc-art-tag-one">
                    Strategy
                  </span>

                  <span className="svc-art-tag svc-art-tag-two">
                    Creativity
                  </span>

                  <span className="svc-art-tag svc-art-tag-three">
                    Growth
                  </span>

                  <span className="svc-art-caption">
                    MARKETMIND LABS
                  </span>

                </div>
              )}

            </div>
          </div>
        </div>
      </section>

      {features.length > 0 && (
        <section className="svc-section svc-capabilities">
          <div className="container">

            <div className="svc-section-heading">
              <p className="svc-kicker">Our capabilities</p>
              <h2>What's <span>included.</span></h2>
              <p>
                Explore the capabilities that make up our
                integrated service offering.
              </p>
            </div>

            <div className="svc-capability-grid">
              {features.map((feature, index) => (
                <article
                  className="svc-capability-card"
                  key={feature.id || index}
                >
                  <div className="svc-card-top">
                    <span className="svc-card-icon">
                      <Icon name="check" size={24} />
                    </span>

                    <span className="svc-card-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3>{feature.label}</h3>
                </article>
              ))}
            </div>

          </div>
        </section>
      )}

      {sections.length > 0 && (
        <section className="svc-section svc-content">
          <div className="container">
            <div className="svc-content-stack">
              {sections.map((section, index) => (
                <article
                  key={index}
                  className={
                    index === 0
                      ? 'svc-content-panel svc-content-intro'
                      : 'svc-content-panel'
                  }
                >
                  <RichText
                    data={section}
                    className="prose svc-prose"
                  />
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="svc-section svc-approach">
        <div className="container">

          <div className="svc-section-heading">
            <p className="svc-kicker">Our approach</p>
            <h2>From strategy <span>to execution.</span></h2>
          </div>

          <div className="svc-process-grid">
            {[
              ['Discover', 'Understand your business and objectives.'],
              ['Strategize', 'Build a focused plan around your goals.'],
              ['Create', 'Develop purposeful creative solutions.'],
              ['Execute', 'Bring the approved strategy to life.'],
              ['Optimize', 'Review insights and improve continuously.'],
            ].map(([title, description], index) => (
              <article className="svc-process-card" key={title}>
                <span className="svc-process-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>

        </div>
      </section>

      <section className="svc-section">
        <div className="container">
          <div className="svc-conversion">

            <div>
              <p className="svc-kicker">Built around your business</p>
              <h2>Let's find the right solution.</h2>
              <p>
                Tell us about your business, challenges and goals.
                We'll help you identify the right marketing approach.
              </p>
            </div>

            <div className="svc-actions">
              <Link href={audit} className="btn btn-primary">
                Get a Free Marketing Audit
              </Link>

              <Link
                href="/book-a-consultation"
                className="btn btn-ghost"
              >
                Book a Consultation
              </Link>

              {settings.whatsapp && (
                <a
                  className="btn btn-whatsapp"
                  href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                    `Hi MarketMind Labs, I'm interested in ${s.title}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp Us
                </a>
              )}
            </div>

          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="svc-section svc-faq">
          <div className="container">
            <div className="svc-section-heading">
              <p className="svc-kicker">Frequently asked questions</p>
              <h2>Good to <span>know.</span></h2>
            </div>

            <FaqList faqs={faqs} />
            <JsonLd data={faqJsonLd(faqs)} />
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="svc-section svc-related">
          <div className="container">

            <div className="svc-section-heading">
              <p className="svc-kicker">More possibilities</p>
              <h2>Explore our <span>other services.</span></h2>
            </div>

            <div className="card-grid">
              {others.map(o => (
                <article key={o.id} className="card glow-card">
                  <div className="card-body">
                    <span className="svc-card-icon">
                      <Icon name={o.icon} size={28} />
                    </span>

                    <h3>
                      <Link
                        href={`/services/${o.slug}`}
                        className="card-link"
                      >
                        {o.title}
                      </Link>
                    </h3>

                    <p>{o.summary}</p>
                    <span className="text-link">
                      Explore &rarr;
                    </span>
                  </div>
                </article>
              ))}
            </div>

          </div>
        </section>
      )}

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: s.title,
          description: s.summary,
          serviceType: s.title,
          url: `${base}/services/${s.slug}`,
          provider: { '@id': `${base}/#organization` },
          areaServed: {
            '@type': 'Country',
            name: 'India',
          },
        }}
      />

    </div>
  )
}