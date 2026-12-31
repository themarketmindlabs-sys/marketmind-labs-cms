import Link from 'next/link'
import { Icon } from '@/components/Icon'
import './service-grid.css'

export type ServiceItem = {
  id: string | number
  slug: string
  title: string
  shortLabel?: string | null
  summary: string
  features: string[]
}

const visuals: Record<string, string> = {
  'brand-marketing': 'brand',
  'performance-marketing': 'performance',
  'social-media-management': 'social',
  'seo-and-search-visibility': 'seo',
  'website-development': 'website',
  'creative-production': 'creative',
  'event-management': 'events',
  'digital-invitations-and-smart-cards': 'invitations',
  'business-growth-consulting': 'consulting',
}

export function ServicesAccordion({
  services
}: {
  services: ServiceItem[]
  showPills?: boolean
}) {
  return (
    <div className="mm-service-grid">
      {services.map((s) => {
        const visual = visuals[s.slug]

        return (
          <article
            className="mm-service-card"
            id={`svc-${s.id}`}
            key={s.id}
          >
            <Link
              href={`/services/${s.slug}`}
              className="mm-service-link"
            >
              <div className="mm-service-media">
                <div
                  className={`mm-service-image ${
                    visual ? `visual-${visual}` : 'visual-fallback'
                  }`}
                  aria-hidden="true"
                >
                  {!visual && <Icon name="spark" size={42} />}
                </div>
              </div>

              <div className="mm-service-copy">
                <h3>{s.title}</h3>
                <p>{s.summary}</p>

                <div className="mm-service-bottom">
                  <span>Explore service</span>
                  <span className="mm-service-arrow" aria-hidden="true">
                    &#8599;
                  </span>
                </div>
              </div>
            </Link>
          </article>
        )
      })}
    </div>
  )
}