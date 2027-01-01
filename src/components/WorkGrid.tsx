'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import './work-editorial.css'

export type WorkItem = {
  id: string | number
  slug?: string
  title: string
  category: string
  categoryLabel: string
  summary?: string | null
  image?: { url: string; alt: string } | null
  placeholder?: boolean
}

const filters = [
  ['all', 'All'],
  ['brand', 'Branding'],
  ['social', 'Social'],
  ['ads', 'Advertising'],
  ['web', 'Websites'],
  ['video', 'Video'],
  ['events', 'Events'],
  ['campaign', 'Campaigns'],
]

export function WorkGrid({
  items,
  showFilters = true
}: {
  items: WorkItem[]
  showFilters?: boolean
}) {
  const [filter, setFilter] = useState('all')

  const projects = items.filter((item) => !item.placeholder)
  const present = new Set(projects.map((item) => item.category))
  const active = present.has(filter) ? filter : 'all'

  const visible = projects.filter(
    (item) => active === 'all' || item.category === active
  )

  if (!projects.length) {
    return (
      <div className="mm-work-empty">
        <h3>Our next creative story is in the making.</h3>
        <p>New projects will appear here as they are published.</p>
        <Link href="/contact" className="btn btn-primary">
          Start a project
        </Link>
      </div>
    )
  }

  return (
    <>
      {showFilters && present.size > 1 && (
        <div className="mm-work-filters"
          role="group"
          aria-label="Filter projects">
          {filters.filter(
            ([key]) => key === 'all' || present.has(key)
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`pill${active === key ? ' is-active' : ''}`}
              aria-pressed={active === key}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="mm-work-grid">
        {visible.map((item, i) => {
          const featured =
            i === 0 && (active === 'all' || visible.length === 1)

          const inner = (
            <>
              <div className="mm-work-media">
                {item.image?.url ? (
                  <Image unoptimized={item.image.url.startsWith('/api/media/file/')}
                    src={item.image.url}
                    alt={item.image.alt || item.title}
                    fill
                    sizes={
                      featured
                        ? '(max-width: 800px) 100vw, 700px'
                        : '(max-width: 800px) 100vw, 600px'
                    }
                  />
                ) : (
                  <div className="mm-work-no-image">
                    Preview unavailable
                  </div>
                )}
              </div>

              <div className="mm-work-copy">
                <span className="mm-work-category">
                  {item.categoryLabel}
                </span>

                <h3>{item.title}</h3>

                {item.summary && <p>{item.summary}</p>}

                {item.slug && (
                  <div className="mm-work-action">
                    <span>Explore project</span>
                    <span className="mm-work-arrow"
                      aria-hidden="true">
                      &#8599;
                    </span>
                  </div>
                )}
              </div>
            </>
          )

          const cls = `mm-work-card${
            featured ? ' mm-work-featured' : ''
          }`

          return (
            <article key={item.id} className={cls}>
              {item.slug ? (
                <Link
                  href={`/work/${item.slug}`}
                  className="mm-work-link"
                >
                  {inner}
                </Link>
              ) : (
                <div className="mm-work-link">{inner}</div>
              )}
            </article>
          )
        })}
      </div>
    </>
  )
}