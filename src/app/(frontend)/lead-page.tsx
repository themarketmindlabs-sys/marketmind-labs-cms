import { PageHero } from '@/components/Sections'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { EnquiryForm } from '@/components/EnquiryForm'
import { WhatsAppIcon } from '@/components/Icon'
import { getServices, getSettings, getSocialLinks } from '@/lib/payload'
import { siteUrl } from '@/lib/seo'
import { telHref, waHref } from '@/lib/format'
import Link from 'next/link'
import { SocialLinks } from '@/components/SocialLinks'

type Kind = 'contact' | 'audit' | 'consultation'

/** Shared layout for the Contact, Free Marketing Audit and Consultation pages */
export async function LeadPage({ kind, path, crumb, title, accent, lead, intro, points, defaultService }: {
  kind: Kind; path: string; crumb: string; title: string; accent: string; lead: string; intro: string; points?: string[]; defaultService?: string
}) {
  const [settings, services, base, socials] = await Promise.all([getSettings(), getServices(), siteUrl(), getSocialLinks()])
  const wa = waHref(settings.whatsapp, settings.whatsappMessage)
  const a = settings.address
  return (
    <>
      <PageHero title={title} accent={accent} lead={lead} />
      <section className="section contact mm-inner-page mm-lead-page" id="contact">
        <div className="container">
          <Breadcrumbs items={[{ label: crumb }]} base={base} />
          <div className="contact-grid">
            <div className="contact-info">
              <nav className="lead-tabs" aria-label="Ways to start">
                <Link href="/contact" className={`pill${kind === 'contact' ? ' is-active' : ''}`} aria-current={kind === 'contact' ? 'page' : undefined}>Enquiry</Link>
                <Link href="/free-marketing-audit" className={`pill${kind === 'audit' ? ' is-active' : ''}`} aria-current={kind === 'audit' ? 'page' : undefined}>Free audit</Link>
                <Link href="/book-a-consultation" className={`pill${kind === 'consultation' ? ' is-active' : ''}`} aria-current={kind === 'consultation' ? 'page' : undefined}>Consultation</Link>
              </nav>
              <p>{intro}</p>
              {points && <ul className="aside-list" style={{ margin: '1.2rem 0 0' }}>{points.map((p) => <li key={p}>{p}</li>)}</ul>}
              <ul className="contact-list">
                <li><span className="ci-label">Email</span><a href={`mailto:${settings.email}?subject=Enquiry%20from%20website`}>{settings.email}</a></li>
                {!!settings.phones?.length && <li><span className="ci-label">Phone</span>{settings.phones.map((p) => <a key={p.id || p.number} href={telHref(p.number)}>{p.number}</a>)}</li>}
                <li><span className="ci-label">Studio</span><span>{[a?.locality, a?.region, a?.country].filter(Boolean).join(', ')} – {a?.postalCode}</span></li>
              </ul>
              <div className="contact-actions">
                {wa && <a className="btn btn-whatsapp" href={wa} target="_blank" rel="noopener"><WhatsAppIcon /> Chat on WhatsApp</a>}
                <a className="btn btn-ghost" href={`mailto:${settings.email}?subject=Enquiry%20from%20website`}>Send an email</a>
              </div>
              {kind === 'contact' && socials.length > 0 && (
                <div className="socials">
                  <p className="ci-label" id="follow-us">Follow us</p>
                  <SocialLinks links={socials} label="Follow MarketMind Labs" />
                </div>
              )}
            </div>
            <EnquiryForm kind={kind} services={services.map((s) => s.title)} serviceOptions={services.map((s) => ({ slug: s.slug, title: s.title }))} whatsapp={settings.whatsapp} email={settings.email} defaultService={services.find((s) => s.slug === defaultService || s.title === defaultService)?.title} sourcePage={path} />
          </div>
        </div>
      </section>
    </>
  )
}
