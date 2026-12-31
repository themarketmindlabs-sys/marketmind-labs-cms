import type { ContentVisibility } from '@/lib/content-visibility'
import Link from 'next/link'
import type { SiteSetting } from '@/payload-types'
import { telHref } from '@/lib/format'
import type { SocialLink } from '@/lib/social'
import { SocialLinks } from './SocialLinks'

export function Footer({ settings, services, socials = [], content }: { settings: SiteSetting; services: { title: string; slug: string }[]; socials?: SocialLink[]; content: ContentVisibility }) {
  const a = settings.address
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/img/mark-240.webp" alt="" width={240} height={170} className="brand-mark" loading="lazy" />
            <span className="brand-word">Market<span className="brand-accent">Mind</span><small>Labs</small></span>
          </Link>
          <p>{settings.tagline}. An AI-powered digital marketing and creative agency in {a?.locality || 'Vadodara'}, {a?.country || 'India'}.</p>
          <SocialLinks links={socials} label="Follow MarketMind Labs" className="footer-social" size="sm" />
        </div>
        <nav aria-label="Footer: company">
          <h2 className="footer-h">Company</h2>
          <ul>
            <li><Link href="/about">About</Link></li>
            {content.work && <li><Link href="/work">Our Work</Link></li>}
            {content.caseStudies && <li><Link href="/case-studies">Case Studies</Link></li>}
            {content.insights && <li><Link href="/insights">Insights</Link></li>}
            <li><Link href="/free-marketing-audit">Free Marketing Audit</Link></li>
            <li><Link href="/book-a-consultation">Book a Consultation</Link></li>
          </ul>
        </nav>
        <nav aria-label="Footer: services">
          <h2 className="footer-h">Services</h2>
          <ul>
            {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2 className="footer-h">Get in touch</h2>
          <ul>
            <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>
            {settings.phones?.map((p) => <li key={p.id || p.number}><a href={telHref(p.number)}>{p.number}</a></li>)}
            <li>{[a?.locality, a?.region].filter(Boolean).join(', ')} {a?.postalCode}</li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
        <ul>
          <li><Link href="/privacy-policy">Privacy Policy</Link></li>
          <li><Link href="/terms">Terms of Use</Link></li>
        </ul>
      </div>
    </footer>
  )
}
