import Link from 'next/link'
import { PostCard } from '@/components/Sections'
import type { PaginatedDocs } from 'payload'
import type { Post } from '@/payload-types'

export function PostListing({ result, basePath }: { result: PaginatedDocs<Post>; basePath: string }) {
  if (!result.docs.length) {
    return (
      <div className="empty-state reveal">
        <h2>Insights are coming soon</h2>
        <p>We're preparing practical articles on branding, performance marketing, social media and growth. Check back soon.</p>
        <Link href="/free-marketing-audit" className="btn btn-primary">Get a free marketing audit</Link>
      </div>
    )
  }
  const pages = Array.from({ length: result.totalPages }, (_, i) => i + 1)
  const href = (n: number) => (n === 1 ? basePath : `${basePath}?page=${n}`)
  return (
    <>
      <div className="card-grid">{result.docs.map((p) => <PostCard key={p.id} post={p} headingLevel="h2" />)}</div>
      {result.totalPages > 1 && (
        <nav className="pagination" aria-label="Pages">
          {result.hasPrevPage && <Link href={href(result.page! - 1)} rel="prev">← Newer</Link>}
          {pages.map((n) => (n === result.page ? <span key={n} aria-current="page">{n}</span> : <Link key={n} href={href(n)}>{n}</Link>))}
          {result.hasNextPage && <Link href={href(result.page! + 1)} rel="next">Older →</Link>}
        </nav>
      )}
    </>
  )
}
