import Link from 'next/link'
import { PageHero, CtaBand, Display, Testimonials } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RichText } from '@/components/RichText'
import { Media } from '@/components/Media'
import { Icon } from '@/components/Icon'
import { getAboutPage, getHomepage, getIndustries, getSocialLinks, getTestimonials } from '@/lib/payload'
import { SocialLinks } from '@/components/SocialLinks'
import { buildMetadata, siteUrl } from '@/lib/seo'

type AboutNode = {
  type?: string
  text?: string
  children?: AboutNode[]
}

type AboutState = {
  root: { children: AboutNode[]; [key: string]: unknown }
  [key: string]: unknown
}

type AboutNarrative = {
  story: unknown
  sections: { kind: string; data: unknown }[]
}

const narrativeHeadings: Record<string, string> = {
  'our story': 'story',
  'our mission': 'mission',
  'our vision': 'vision',
  'our philosophy': 'philosophy',
  'beyond boundaries': 'reach',
}

const narrativeIcons: Record<string, string> = {
  mission: 'target',
  vision: 'spark',
  philosophy: 'bulb',
  reach: 'grid',
}

function nodeText(node: AboutNode): string {
  return node.text ?? (node.children || []).map(nodeText).join('')
}

function splitAboutNarrative(data: unknown): AboutNarrative {
  if (!data || typeof data !== 'object') {
    return { story: data, sections: [] }
  }

  const state = data as AboutState

  if (!state.root || !Array.isArray(state.root.children)) {
    return { story: data, sections: [] }
  }

  let current = { kind: 'story', nodes: [] as AboutNode[] }
  const groups = [current]

  for (const node of state.root.children) {
    const label = nodeText(node)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[:.]$/, '')

    const kind = node.type === 'heading' || node.type === 'paragraph'
      ? narrativeHeadings[label]
      : undefined

    if (kind && kind !== current.kind) {
      current = { kind, nodes: [] }
      groups.push(current)
    }

    current.nodes.push(node)
  }

  const makeState = (children: AboutNode[]) => ({
    ...state,
    root: { ...state.root, children },
  })

  const storyNodes = groups
    .filter((group) => group.kind === 'story')
    .flatMap((group) => group.nodes)

  return {
    story: storyNodes.length ? makeState(storyNodes) : null,
    sections: groups
      .filter((group) => group.kind !== 'story' && group.nodes.length)
      .map((group) => ({
        kind: group.kind,
        data: makeState(group.nodes),
      })),
  }
}

export const revalidate = 3600

export async function generateMetadata() {
  const a = await getAboutPage()
  return buildMetadata({ title: a.seo?.title || 'About MarketMind Labs', description: a.seo?.description || a.intro, path: '/about', image: a.image })
}

export default async function AboutPage() {
  const [a, h, industries, testimonials, base, socials] = await Promise.all([getAboutPage(), getHomepage(), getIndustries(), getTestimonials(), siteUrl(), getSocialLinks()])
  const narrative = splitAboutNarrative(a.story)
  return (
    <>
      <PageHero eyebrow="About MarketMind Labs" title={a.heading} accent={a.headingAccent} lead={a.intro}>
        <div className="hero-actions"><Link href="/contact" className="btn btn-primary">Work with us <span className="btn-arrow" aria-hidden="true">→</span></Link></div>
      </PageHero>
      <section className="section about mm-inner-page mm-about-page" id="about">
        <div className="container">
          <Breadcrumbs items={[{ label: 'About' }]} base={base} />
          <div className="about-grid">
            <div className="about-visual mm-about-page-visual reveal">
              {a.image && typeof a.image === 'object' ? (
                <div className="article-cover" style={{ width: '100%', aspectRatio: '4/3' }}><Media media={a.image} size="wide" fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
              ) : (
                <div className="mm-about-page-art" role="img" aria-label="MarketMind Labs creative identity artwork" />)}
            </div>
            <div className="about-copy">{narrative.story ? <RichText data={narrative.story} /> : h.about?.paragraphs?.map((p, i) => <p key={i}>{p.text}</p>)}</div>
          </div>
          {narrative.sections.length > 0 && (
            <div className="mm-about-narrative-grid">
              {narrative.sections.map((section, i) => (
                <article
                  key={`${section.kind}-${i}`}
                  className={`mm-about-narrative-card mm-narrative-${section.kind}`}
                >
                  <div className="mm-about-narrative-icon">
                    <Icon name={narrativeIcons[section.kind]} size={30} />
                  </div>
                  <RichText data={section.data} />
                </article>
              ))}
            </div>
          )}

        </div>
      </section>
      {!!a.values?.length && (
        <section className="section why mm-about-values" id="why">
          <div className="container">
            <div className="section-head"><Display text="What we" accent="stand for" /></div>
            <div className="why-grid">{a.values.map((v, i) => <article key={i} className="why-card reveal"><h3>{v.title}</h3><p>{v.text}</p></article>)}</div>
          </div>
        </section>
      )}
      {!!h.process?.length && (
        <section className="section process" id="process">
          <div className="container">
            <div className="section-head"><Display text="How we" accent="work" /></div>
            <ol className="steps">{h.process.map((s, i) => <li className="step reveal" key={i}><span className="step-num">{String(i + 1).padStart(2, '0')}</span><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
          </div>
        </section>
      )}
      {industries.length > 0 && (
        <section className="section"><div className="container"><div className="section-head"><Display text="Industries" accent="we serve" /></div><ul className="industries reveal">{industries.map((i) => <li key={i.id}><Icon name={i.icon} size={18} />{i.name}</li>)}</ul></div></section>
      )}
      {testimonials.length > 0 && (
        <section className="section section-alt"><div className="container"><div className="section-head"><Display text="What clients" accent="say" /></div><Testimonials items={testimonials} /></div></section>
      )}
      {socials.length > 0 && (
        <section className="section social-band" aria-labelledby="follow-heading">
          <div className="container social-band-inner reveal">
            <div>
              <p className="eyebrow">Stay connected</p>
              <h2 id="follow-heading" className="social-band-title">Follow our work</h2>
              <p className="muted">Campaigns, ideas and behind-the-scenes from the MarketMind Labs team.</p>
            </div>
            <SocialLinks links={socials} label="Follow MarketMind Labs" />
          </div>
        </section>
      )}
      <CtaBand />
    </>
  )
}
