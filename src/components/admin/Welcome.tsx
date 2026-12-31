import React from 'react'

const links = [
  ['Write an insight', '/admin/collections/posts/create'],
  ['Add a project', '/admin/collections/projects/create'],
  ['Add a case study', '/admin/collections/case-studies/create'],
  ['Edit the homepage', '/admin/globals/homepage'],
  ['View enquiries', '/admin/collections/enquiries'],
]

export const Welcome = () => (
  <div style={{ marginBottom: 32, padding: '24px 28px', borderRadius: 16, background: 'linear-gradient(120deg, rgba(31,111,255,.14), rgba(10,168,251,.06))', border: '1px solid rgba(31,111,255,.3)' }}>
    <h2 style={{ margin: '0 0 6px' }}>Welcome to the MarketMind Labs dashboard</h2>
    <p style={{ margin: '0 0 16px', opacity: 0.8 }}>
      Everything you publish here appears on the website within a few seconds. Save as draft and use Preview to check a page before publishing.
    </p>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {links.map(([label, href]) => (
        <a key={href} href={href} style={{ padding: '8px 14px', borderRadius: 999, background: '#1a5ff0', color: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}>
          {label}
        </a>
      ))}
      <a href="/" target="_blank" rel="noopener" style={{ padding: '8px 14px', borderRadius: 999, border: '1px solid currentColor', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}>
        Open website ↗
      </a>
    </div>
  </div>
)
