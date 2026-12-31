import Link from 'next/link'
import { JsonLd } from './JsonLd'

export function Breadcrumbs({ items, base }: { items: { label: string; href?: string }[]; base: string }) {
  const all = [{ label: 'Home', href: '/' }, ...items]
  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <ol>
          {all.map((it, i) => (
            <li key={i}>{it.href && i < all.length - 1 ? <Link href={it.href}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}</li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: all.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.label, ...(it.href ? { item: `${base}${it.href}` } : {}) })),
        }}
      />
    </>
  )
}
