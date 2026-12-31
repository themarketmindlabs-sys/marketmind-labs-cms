'use client'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { ensureTheme } from './ThemeScript'

/** Scroll reveals, card glow, hero parallax, 3D tilt and process progress, re-attached on every page */
export function SiteEffects() {
  const pathname = usePathname()

  useEffect(() => {
    ensureTheme()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = matchMedia('(pointer: fine)').matches
    const cleanups: (() => void)[] = []
    const $$ = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s))

    // Reveals
    const reveals = $$('.reveal:not(.is-in)')
    if (reduce || !('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-in'))
    else {
      const io = new IntersectionObserver(
        (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } }),
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      )
      reveals.forEach((el) => {
        const p = el.parentElement
        if (p && /why-grid|steps|work-grid|card-grid/.test(p.className) && !el.style.getPropertyValue('--d')) {
          el.style.setProperty('--d', `${(Array.prototype.indexOf.call(p.children, el) % 3) * 0.1}s`)
        }
        io.observe(el)
      })
      cleanups.push(() => io.disconnect())
    }

    // Process progress line
    const proc = document.querySelector<HTMLElement>('.process')
    const steps = $$('.step')
    if (proc && steps.length) {
      const line = proc.querySelector<HTMLElement>('.steps-line')
      const on = () => {
        const r = proc.getBoundingClientRect()
        const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height * 0.9)))
        line?.style.setProperty('--p', p.toFixed(3))
        steps.forEach((s, i) => s.classList.toggle('is-lit', p >= (i + 0.5) / steps.length))
      }
      on()
      window.addEventListener('scroll', on, { passive: true })
      cleanups.push(() => window.removeEventListener('scroll', on))
    }

    if (!reduce && fine) {
      // Card glow follows the cursor
      const glow = (e: PointerEvent) => {
        const c = (e.target as HTMLElement).closest<HTMLElement>('.why-card, .glow-card')
        if (!c) return
        const r = c.getBoundingClientRect()
        c.style.setProperty('--mx', `${e.clientX - r.left}px`)
        c.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
      document.addEventListener('pointermove', glow, { passive: true })
      cleanups.push(() => document.removeEventListener('pointermove', glow))

      // Hero floaters parallax
      const floaters = $$('.floater')
      const hero = document.querySelector('.hero')
      if (hero && floaters.length) {
        let fx = 0, fy = 0, tx = 0, ty = 0, raf = 0
        const loop = () => {
          fx += (tx - fx) * 0.06; fy += (ty - fy) * 0.06
          floaters.forEach((f, i) => {
            const d = parseFloat(f.dataset.depth || '1')
            const bob = Math.sin(performance.now() / 1400 + i * 1.7) * 6
            f.style.transform = `translate3d(${(fx * 22 * d).toFixed(1)}px,${(fy * 18 * d + bob).toFixed(1)}px,0) rotateX(${(-fy * 10).toFixed(1)}deg) rotateY(${(fx * 14).toFixed(1)}deg)`
          })
          raf = requestAnimationFrame(loop)
        }
        const move = (e: PointerEvent) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5 }
        window.addEventListener('pointermove', move, { passive: true })
        const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { if (!raf) raf = requestAnimationFrame(loop) } else { cancelAnimationFrame(raf); raf = 0 } }))
        io.observe(hero)
        cleanups.push(() => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', move) })
      }

      // 3D tilt
      $$('[data-tilt]').forEach((tilt) => {
        const parent = tilt.parentElement!
        const mv = (e: PointerEvent) => {
          const r = parent.getBoundingClientRect()
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
          tilt.style.transform = `perspective(900px) rotateY(${(x * 16).toFixed(1)}deg) rotateX(${(-y * 16).toFixed(1)}deg)`
        }
        const lv = () => { tilt.style.transform = '' }
        parent.addEventListener('pointermove', mv)
        parent.addEventListener('pointerleave', lv)
        cleanups.push(() => { parent.removeEventListener('pointermove', mv); parent.removeEventListener('pointerleave', lv) })
      })
    }
    return () => cleanups.forEach((f) => f())
  }, [pathname])

  return null
}
