import React from 'react'

export const Logo = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/assets/img/mark-240.webp" alt="" width={56} height={40} />
    <span style={{ fontWeight: 800, fontSize: 26, letterSpacing: '-.01em' }}>
      Market<span style={{ color: '#0aa8fb' }}>Mind</span>{' '}
      <span style={{ fontWeight: 500, fontSize: 13, letterSpacing: '.3em', opacity: 0.7 }}>LABS</span>
    </span>
  </div>
)

export const Icon = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/assets/img/mark-240.webp" alt="MarketMind Labs" width={28} height={20} />
)
