import Link from 'next/link'

export const metadata = { title: 'Page not found | MarketMind Labs', robots: { index: false } }

export default function NotFound() {
  return (
    <section className="page-hero" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      {/* React hoists this into <head>; keeps the title when the 404 is rendered in the browser */}
      <title>Page not found | MarketMind Labs</title>
      <div className="container">
        <p className="eyebrow">Error 404</p>
        <h1 style={{ margin: '0 auto' }}>Page <span className="accent">not found.</span></h1>
        <p className="lead" style={{ margin: '1.2rem auto 2rem' }}>The page you're looking for has moved or doesn't exist.</p>
        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <Link href="/" className="btn btn-primary">Back to home <span className="btn-arrow" aria-hidden="true">→</span></Link>
          <Link href="/contact" className="btn btn-ghost">Contact us</Link>
        </div>
      </div>
    </section>
  )
}
