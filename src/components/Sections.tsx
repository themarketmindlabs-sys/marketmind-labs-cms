import Link from 'next/link'
import { WaveCanvas } from './WaveCanvas'
import { Icon } from './Icon'
import { Media } from './Media'
import { formatDate } from '@/lib/format'
import type { Faq, Post, Testimonial } from '@/payload-types'

/** Big uppercase heading with an optional blue part, as in the reference template */
export function Display({ as: Tag = 'h2', text, accent, className = 'display', id }: { as?: 'h1' | 'h2'; text?: string | null; accent?: string | null; className?: string; id?: string }) {
  return (
    <Tag className={`${className} reveal`} id={id}>
      {text} {accent && <span className="accent">{accent}</span>}
    </Tag>
  )
}

export function PageHero({ title, accent, lead, eyebrow, children }: { title: string; accent?: string | null; lead?: string | null; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <section className="page-hero">
      <WaveCanvas lines={26} growth={false} amp={1.2} speed={0.7} alpha={0.85} />
      <div className="hero-vignette" aria-hidden="true" />
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>
          {title} {accent && <span className="accent">{accent}</span>}
        </h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  )
}

export function CtaBand({ heading, accent, text, label, link }: { heading?: string | null; accent?: string | null; text?: string | null; label?: string | null; link?: string | null }) {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <WaveCanvas className="cta-canvas" lines={22} growth={false} amp={0.8} speed={0.7} alpha={0.8} trackPointer={false} />
      <div className="container cta-inner">
        <h2 id="cta-title" className="display reveal">
          {heading || 'Your next growth story'} <span className="accent">{accent || 'starts here.'}</span>
        </h2>
        {text && <p className="lead reveal">{text}</p>}
        <Link href={link || '/contact'} className="btn btn-primary btn-lg reveal">
          {label || "Let's Build Something Great"} <span className="btn-arrow" aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  if (!faqs.length) return null
  return (
    <div className="faq-list">
      {faqs.map((f) => (
        <details key={f.id} className="reveal">
          <summary>{f.question}</summary>
          <p>{f.answer}</p>
        </details>
      ))}
    </div>
  )
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  }
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null
  return (
    <div className="testimonials-grid">
      {items.map((t) => (
        <figure key={t.id} className="testimonial reveal">
          <blockquote>“{t.quote}”</blockquote>
          <figcaption>
            {t.photo && typeof t.photo === 'object' && <Media media={t.photo} size="thumb" sizes="48px" />}
            <div>
              <strong>{t.name}</strong>
              <span>{[t.designation, t.company].filter(Boolean).join(', ')}</span>
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export function PostCard({ post, headingLevel = 'h3' }: { post: Post; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel
  const cat = Array.isArray(post.categories) && typeof post.categories[0] === 'object' ? post.categories[0] : null
  return (
    <article className="card glow-card reveal">
      <div className="card-media">
        {post.featuredImage && typeof post.featuredImage === 'object' ? (
          <Media media={post.featuredImage} size="card" fill sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 33vw" />
        ) : (
          <div className="work-art art-brand" aria-hidden="true"><span style={{ fontSize: '5rem' }}>Aa</span></div>
        )}
      </div>
      <div className="card-body">
        <div className="card-meta">
          {cat && <span className="tag">{(cat as any).title}</span>}
          <time dateTime={post.publishedAt || undefined}>{formatDate(post.publishedAt)}</time>
        </div>
        <H><Link href={`/insights/${post.slug}`} className="card-link">{post.title}</Link></H>
        {post.excerpt && <p>{post.excerpt}</p>}
        <span className="text-link" aria-hidden="true">Read article →</span>
      </div>
    </article>
  )
}

export function IconBadge({ name }: { name?: string | null }) {
  return <div className="why-icon" aria-hidden="true"><Icon name={name} /></div>
}
