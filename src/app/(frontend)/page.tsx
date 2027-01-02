import './home-hero.css'
import Link from 'next/link'
import { ServicesAccordion } from '@/components/ServicesAccordion'
import { WorkGrid } from '@/components/WorkGrid'
import { CtaBand, Display, FaqList, PostCard, Testimonials, faqJsonLd, IconBadge } from '@/components/Sections'
import { JsonLd } from '@/components/JsonLd'
import { getFaqs, getHomepage, getIndustries, getPosts, getProjects, getServices, getTestimonials } from '@/lib/payload'
import { buildMetadata } from '@/lib/seo'
import { toWorkItems } from '@/lib/work'
import { Icon } from '@/components/Icon'

export const revalidate = 3600

export async function generateMetadata() {
  const h = await getHomepage()
  return buildMetadata({ title: h.seoTitle, description: h.seoDescription, path: '/', absoluteTitle: true })
}


export default async function Home() {
  const [h, services, featured, allProjects, testimonials, faqs, posts, industries] = await Promise.all([
    getHomepage(), getServices(), getProjects({ featured: true, limit: 7 }), getProjects({ limit: 7 }), getTestimonials(), getFaqs(true), getPosts({ limit: 3 }), getIndustries(),
  ])
  const projects = featured.length ? featured : allProjects
  const work = toWorkItems(projects)

  return (
    <>
      {/* HERO */}
      <link rel="preload" as="image" href="/assets/img/marketmind-hero-creative.webp" fetchPriority="high" />
      <section className="mm-home-hero" aria-labelledby="hero-title">
        <div className="mm-hero-art" aria-hidden="true" />

        <div className="container mm-hero-inner">
          <div className="mm-hero-copy">
            {h.heroBadge && (
              <p className="mm-hero-badge">{h.heroBadge}</p>
            )}

            <h1 id="hero-title" className="mm-hero-title">
              <span>{h.heroLine1}</span>
              <span className="mm-hero-accent">{h.heroLine2}</span>
            </h1>

            {h.heroText && (
              <p className="mm-hero-description">{h.heroText}</p>
            )}

            <div className="mm-hero-actions">
              <Link
                href={h.heroPrimary?.link || '/free-marketing-audit'}
                className="btn btn-primary"
              >
                {h.heroPrimary?.label || 'Get a Free Marketing Audit'}
              </Link>

              <Link
                href={h.heroSecondary?.link || '/services'}
                className="btn btn-ghost"
              >
                {h.heroSecondary?.label || 'Explore Our Services'}
              </Link>
            </div>
          </div>
        </div>

        <div className="container mm-hero-signature">
          {(h.floaters?.length ? h.floaters : [
            { label: 'Strategy' },
            { label: 'Creativity' },
            { label: 'Growth' },
          ]).slice(0, 3).map((item, i) => (
            <span key={i}>{item.label}</span>
          ))}
        </div>
      </section>

{/* MARQUEE */}
      {!!h.marquee?.length && (
        <section className="marquee-band" id="marquee" aria-label="What we do">
          {h.marqueeLabel && <p className="eyebrow center">{h.marqueeLabel}</p>}
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track">
              {[...h.marquee, ...h.marquee].map((m, i) => <span key={i}>{m.label}</span>)}
            </div>
          </div>
        </section>
      )}

      {/* SERVICES */}
      <section className="section services" id="services" aria-labelledby="services-title">
        <div className="container">
          <div className="section-head">
            <Display id="services-title" text="Our" accent="Services" />
            {h.servicesIntro && <p className="lead reveal">{h.servicesIntro}</p>}
          </div>
          <ServicesAccordion services={services.map((s) => ({ id: s.id, slug: s.slug!, title: s.title, shortLabel: s.shortLabel, summary: s.summary, features: (s.features || []).map((f) => f.label) }))} />
          <div className="section-cta"><Link href="/services" className="btn btn-ghost">View all services</Link></div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section about" id="about" aria-labelledby="about-title">
        <div className="container about-grid">
          <div className="mm-original-about-visual"
            role="img"
            aria-label="MarketMind Labs creative identity and Kinjal Bags portfolio artwork"
          />

<div className="about-copy">
            {h.about?.eyebrow && <p className="eyebrow reveal">{h.about.eyebrow}</p>}
            <h2 id="about-title" className="h2 reveal">{h.about?.heading} {h.about?.headingAccent && <span className="accent">{h.about.headingAccent}</span>}</h2>
            {h.about?.paragraphs?.map((p, i) => <p key={i} className="reveal">{p.text}</p>)}
            <Link href="/about" className="btn btn-ghost reveal">More about us</Link>
          </div>
        </div>
      </section>

      {/* WORK */}
      {projects.length > 0 && (<section className="section work" id="work" aria-labelledby="work-title">
        <div className="container">
          <div className="section-head split-head">
            <div>
              <Display id="work-title" text="Our" accent="Work" />
              {h.workIntro && <p className="lead reveal">{h.workIntro}</p>}
            </div>
          </div>
          <WorkGrid items={work} />
          <div className="section-cta"><Link href="/work" className="btn btn-ghost">See all work</Link></div>
        </div>
      </section>)}

      {/* PROCESS */}
      {!!h.process?.length && (
        <section className="section process" id="process" aria-labelledby="process-title">
          <div className="container">
            <div className="section-head">
              <Display id="process-title" text="Our" accent="Approach" />
              {h.processIntro && <p className="lead reveal">{h.processIntro}</p>}
            </div>
            <ol className="steps">
              {h.process.map((s, i) => (
                <li className="step reveal" key={i}><span className="step-num">{String(i + 1).padStart(2, '0')}</span><h3>{s.title}</h3><p>{s.text}</p></li>
              ))}
            </ol>
            <div className="steps-line" aria-hidden="true"><span /></div>
          </div>
        </section>
      )}

      {/* WHY */}
      {!!h.why?.items?.length && (
        <section className="section why" id="why" aria-labelledby="why-title">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow reveal">Why MarketMind Labs</p>
              <Display id="why-title" text={h.why.heading} accent={h.why.headingAccent} />
            </div>
            <div className="why-grid">
              {h.why.items.map((w, i) => (
                <article className="why-card reveal" key={i}><IconBadge name={w.icon} /><h3>{w.title}</h3><p>{w.text}</p></article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* INDUSTRIES (only when added in the CMS) */}
      {industries.length > 0 && (
        <section className="section section-alt" aria-labelledby="ind-title">
          <div className="container">
            <div className="section-head"><Display id="ind-title" text="Industries" accent="we serve" /></div>
            <ul className="industries reveal">
              {industries.map((i) => <li key={i.id}><Icon name={i.icon} size={18} />{i.name}</li>)}
            </ul>
          </div>
        </section>
      )}

      {/* TESTIMONIALS (only approved, real ones) */}
      {h.showTestimonials && testimonials.length > 0 && (
        <section className="section" aria-labelledby="t-title">
          <div className="container">
            <div className="section-head"><Display id="t-title" text="What clients" accent="say" /></div>
            <Testimonials items={testimonials} />
          </div>
        </section>
      )}

      {/* INSIGHTS */}
      {h.showInsights && posts.docs.length > 0 && (
        <section className="section section-alt" aria-labelledby="ins-title">
          <div className="container">
            <div className="section-head split-head">
              <Display id="ins-title" text="Latest" accent="Insights" />
              <Link href="/insights" className="btn btn-ghost reveal">All insights</Link>
            </div>
            <div className="card-grid">{posts.docs.map((p) => <PostCard key={p.id} post={p} />)}</div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {h.showFaqs && faqs.length > 0 && (
        <section className="section" aria-labelledby="faq-title">
          <div className="container">
            <div className="section-head"><Display id="faq-title" text="Frequently asked" accent="questions" /></div>
            <FaqList faqs={faqs} />
            <JsonLd data={faqJsonLd(faqs)} />
          </div>
        </section>
      )}

      <CtaBand heading={h.ctaHeading} accent={h.ctaAccent} text={h.ctaText} label={h.ctaButton?.label} link={h.ctaButton?.link} />
    </>
  )
}
