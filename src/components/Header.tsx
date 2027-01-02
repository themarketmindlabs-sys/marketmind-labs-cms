'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { ensureTheme } from './ThemeScript'

const links = [
  { href: '/services', label: 'Services' },
  { href: '/work', label: 'Work' },
  { href: '/case-studies', label: 'Case Studies' },
  { href: '/insights', label: 'Insights' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

import type { ContentVisibility } from '@/lib/content-visibility'

type Banner = { text: string; linkLabel?: string | null; linkUrl?: string | null } | null

export function Header({ ctaLabel, ctaLink, banner, content }: { ctaLabel: string; ctaLink: string; banner?: Banner; content: ContentVisibility }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // Theme: follow the device until the visitor picks one with the switch
  useEffect(() => {
    const root = document.documentElement
    ensureTheme()
    setTheme((root.dataset.theme as 'light' | 'dark') || 'dark')
    const mq = matchMedia('(prefers-color-scheme: light)')
    const onSys = (e: MediaQueryListEvent) => {
      let stored: string | null = null
      try { stored = localStorage.getItem('mml-theme') } catch {}
      if (!stored) apply(e.matches ? 'light' : 'dark', false)
    }
    mq.addEventListener('change', onSys)
    return () => mq.removeEventListener('change', onSys)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const apply = useCallback((t: 'light' | 'dark', persist: boolean) => {
    const root = document.documentElement
    root.classList.add('theme-switching')
    root.dataset.theme = t
    if (persist) { try { localStorage.setItem('mml-theme', t) } catch {} }
    setTheme(t)
    document.dispatchEvent(new CustomEvent('mml:theme', { detail: t }))
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')))
  }, [])

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    document.body.classList.toggle('nav-open', open)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    const onResize = () => { if (window.innerWidth > 900) setOpen(false) }
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize) }
  }, [open])

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`} id="top">
      {banner && (
        <div className="banner" role="note">
          {banner.text}
          {banner.linkUrl && banner.linkLabel && <Link href={banner.linkUrl}>{banner.linkLabel}</Link>}
        </div>
      )}
      <div className="container header-inner">
        <Link href="/" className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/img/mark-240.webp"
            srcSet="/assets/img/mark-80.webp 80w, /assets/img/mark-160.webp 160w, /assets/img/mark-240.webp 240w"
            sizes="70px"
            alt=""
            width={240}
            height={170}
            className="brand-mark"
          />
          <span className="brand-word">Market<span className="brand-accent">Mind</span><small>Labs</small></span>
        </Link>

        <nav className="main-nav" id="main-nav" aria-label="Main">
          <ul>
            {links.filter((l) => l.href === '/work' ? content.work : l.href === '/case-studies' ? content.caseStudies : l.href === '/insights' ? content.insights : true).map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={isActive(l.href) ? 'is-active' : undefined} aria-current={isActive(l.href) ? 'page' : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={ctaLink} className="btn btn-primary btn-sm nav-cta-mobile">{ctaLabel} <span className="btn-arrow" aria-hidden="true">→</span></Link>
        </nav>

        <div className="header-tools">
          <button className="theme-toggle" type="button" onClick={() => apply(theme === 'light' ? 'dark' : 'light', true)} aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'} aria-pressed={theme === 'light'}>
            <svg className="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
            <svg className="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          </button>
          <Link href={ctaLink} className="btn btn-primary btn-sm header-cta">{ctaLabel} <span className="btn-arrow" aria-hidden="true">→</span></Link>
          <button className="nav-toggle" type="button" aria-controls="main-nav" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
            <span></span><span></span>
          </button>
        </div>
      </div>
    </header>
  )
}
