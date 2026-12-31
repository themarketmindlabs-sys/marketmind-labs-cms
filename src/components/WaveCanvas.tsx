'use client'
import { useEffect, useRef } from 'react'

type Opts = { lines?: number; growth?: boolean; amp?: number; speed?: number; alpha?: number; trackPointer?: boolean; className?: string }

/**
 * 3D wave field (canvas 2D, no libraries). Echoes the reference template's
 * silk-wave hero; one brand-blue line climbs through it as a growth trajectory.
 * Starts after the page is idle, pauses off-screen, renders one still frame for
 * reduced motion, and uses a lighter mode on phones / low-power devices.
 */
export function WaveCanvas({ lines = 40, growth = true, amp = 1.7, speed = 1, alpha = 1, trackPointer = true, className = 'hero-canvas' }: Opts) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const nav = navigator as any
    const lowPower = !!nav.connection?.saveData || (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4 || window.innerWidth < 640
    const root = document.documentElement
    const readRgb = () => (getComputedStyle(root).getPropertyValue('--wave').trim() || '150,170,205').split(',').map((x) => parseInt(x, 10))
    let rgb = readRgb()
    let light = root.dataset.theme === 'light'
    let w = 1, h = 1, n = lines, step = 14, t = Math.random() * 100
    let mx = 0, my = 0, tx = 0, ty = 0, raf = 0, running = false, inView = true, skip = false

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const r = c.getBoundingClientRect()
      w = Math.max(1, r.width); h = Math.max(1, r.height)
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      n = lowPower ? Math.round(lines * 0.6) : lines
      step = lowPower ? 20 : 14
      if (!running) draw()
    }
    const surface = (u: number, v: number) =>
      amp * (Math.sin(u * 5.2 + t * 0.55 + v * 3.1) * 0.55 + Math.sin(u * 2.3 - t * 0.35 + v * 6.0) * 0.35 + Math.cos(u * 9.0 + t * 0.8 - v * 2.0) * 0.12)
    const project = (u: number, v: number, y: number): [number, number] => {
      const horizon = h * (0.06 + my * 0.03)
      const persp = 1 / (0.35 + v * 2.4)
      return [w / 2 + (u - 0.5 + mx * 0.05 * v) * w * 1.9 * persp, horizon + (1.05 - y * 0.24) * h * 0.4 * persp]
    }
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.lineJoin = 'round'
      for (let i = n - 1; i >= 0; i--) {
        const v = i / (n - 1), near = 1 - v
        ctx.beginPath()
        for (let s = -40; s <= w + 40; s += step) {
          const u = s / w
          const p = project(u, v, surface(u, v))
          s === -40 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])
        }
        const a = (0.05 + near * 0.22) * alpha * (light ? 0.9 : 1)
        const k = light ? 0 : near * 50
        ctx.strokeStyle = `rgba(${Math.round(rgb[0] + k)},${Math.round(rgb[1] + k)},${Math.round(rgb[2] + k)},${a.toFixed(3)})`
        ctx.lineWidth = 0.6 + near * 1.1
        ctx.stroke()
      }
      if (!growth) return
      const pts: [number, number][] = []
      for (let s = -40; s <= w + 40; s += step) {
        const u = s / w
        pts.push(project(u, 0.06, surface(u, 0.06) * 0.55 + Math.pow(Math.max(0, u), 1.8) * 1.5))
      }
      const g = ctx.createLinearGradient(0, 0, w, 0)
      g.addColorStop(0, 'rgba(31,111,255,0)'); g.addColorStop(0.45, 'rgba(31,111,255,.35)'); g.addColorStop(1, 'rgba(10,168,251,.95)')
      ctx.save()
      ctx.shadowColor = light ? 'rgba(31,111,255,.35)' : 'rgba(10,168,251,.7)'
      ctx.shadowBlur = lowPower ? 0 : 18
      ctx.strokeStyle = g; ctx.lineWidth = 2.2
      ctx.beginPath(); pts.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke()
      ctx.restore()
      const q = pts[Math.min(pts.length - 1, Math.floor(((t * 0.12) % 1) * pts.length))]
      if (q) { ctx.fillStyle = light ? '#1257e6' : '#bfe9ff'; ctx.beginPath(); ctx.arc(q[0], q[1], 3.2, 0, Math.PI * 2); ctx.fill() }
    }
    const frame = () => {
      if (!running) return
      raf = requestAnimationFrame(frame)
      if (lowPower) { skip = !skip; if (skip) return }
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05; t += 0.012 * speed
      draw()
    }
    const start = () => { if (reduce || running || !inView || document.hidden) return; running = true; raf = requestAnimationFrame(frame) }
    const stop = () => { running = false; cancelAnimationFrame(raf) }

    let io: IntersectionObserver | null = null
    const onPointer = (e: PointerEvent) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2 }
    const onVis = () => (document.hidden ? stop() : start())
    const onTheme = () => { light = root.dataset.theme === 'light'; rgb = readRgb(); if (!running) draw() }

    const init = () => {
      resize()
      window.addEventListener('resize', resize, { passive: true })
      if (!reduce) {
        io = new IntersectionObserver((es) => es.forEach((e) => { inView = e.isIntersecting; inView ? start() : stop() }))
        io.observe(c)
        if (trackPointer && matchMedia('(pointer: fine)').matches) window.addEventListener('pointermove', onPointer, { passive: true })
        document.addEventListener('visibilitychange', onVis)
      }
    }
    document.addEventListener('mml:theme', onTheme)
    const idle = (window as any).requestIdleCallback ? (window as any).requestIdleCallback(init, { timeout: 800 }) : window.setTimeout(init, 200)

    return () => {
      stop()
      ;(window as any).cancelIdleCallback ? (window as any).cancelIdleCallback(idle) : clearTimeout(idle)
      io?.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVis)
      document.removeEventListener('mml:theme', onTheme)
    }
  }, [lines, growth, amp, speed, alpha, trackPointer])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
