import { getContentVisibility } from '@/lib/content-visibility'
import type { Metadata, Viewport } from 'next'
import { isPreview } from '@/lib/payload'
import './globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { SiteEffects } from '@/components/SiteEffects'
import { AnalyticsConsent } from '@/components/AnalyticsConsent'
import { ThemeScript } from '@/components/ThemeScript'
import { JsonLd } from '@/components/JsonLd'
import { WhatsAppIcon } from '@/components/Icon'
import { getServices, getSettings, getSocialLinks } from '@/lib/payload'
import { siteUrl } from '@/lib/seo'
import { waHref } from '@/lib/format'

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#07090f' },
    { media: '(prefers-color-scheme: light)', color: '#f5f7fb' },
  ],
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export async function generateMetadata(): Promise<Metadata> {
  const base = await siteUrl()
  return {
    metadataBase: new URL(base),
    icons: { icon: '/assets/img/icon-32.png', apple: '/assets/img/icon-180.png' },
    manifest: '/site.webmanifest',
  }
}

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const [settings, services, draft, base, socials] = await Promise.all([getSettings(), getServices(), isPreview(), siteUrl(), getSocialLinks()])
  const content = await getContentVisibility()
  const wa = waHref(settings.whatsapp, settings.whatsappMessage)
  const banner = settings.banner?.enabled && settings.banner?.text ? settings.banner : null

  const org = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${base}/#organization`,
    name: settings.businessName,
    url: `${base}/`,
    logo: `${base}/assets/img/icon-512.png`,
    image: `${base}/assets/img/og-image.jpg`,
    email: settings.email,
    telephone: settings.phones?.map((p) => p.number.replace(/\s/g, '')),
    address: {
      '@type': 'PostalAddress',
      addressLocality: settings.address?.locality,
      addressRegion: settings.address?.region,
      postalCode: settings.address?.postalCode,
      addressCountry: 'IN',
    },
    areaServed: [{ '@type': 'Country', name: 'India' }],
    sameAs: socials.map((s) => s.url),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Marketing and creative services',
      itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, url: `${base}/services/${s.slug}` } })),
    },
  }

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <link rel="preload" href="/assets/fonts/montserrat-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <JsonLd data={org} />
      </head>
      <body className={banner ? 'has-banner' : undefined}>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header
          content={content}
          ctaLabel={settings.headerCtaLabel || 'Get Started'}
          ctaLink={settings.headerCtaLink || '/contact'}
          banner={banner ? { text: banner.text!, linkLabel: banner.linkLabel, linkUrl: banner.linkUrl } : null}
        />
        <main id="main">{children}</main>
        <Footer content={content} settings={settings} socials={socials} services={services.map((s) => ({ title: s.title, slug: s.slug! }))} />
        {wa && (
          <aside aria-label="Quick contact">
            <a className="wa-float" href={wa} target="_blank" rel="noopener" aria-label="Chat with MarketMind Labs on WhatsApp">
              <WhatsAppIcon size={26} />
            </a>
          </aside>
        )}
        {draft && (
          <div className="preview-bar" role="status">
            Preview mode: you are seeing drafts. <a href="/next/exit-preview">Exit preview</a>
          </div>
        )}
        <SiteEffects />
        {!draft && <AnalyticsConsent />}
      </body>
    </html>
  )
}
