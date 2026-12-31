import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * On-demand cache refresh: when content changes in the dashboard, the affected
 * public pages are rebuilt on their next visit, so the site stays fast (static)
 * and always shows the latest published content.
 */
async function revalidate(paths: string[], layout = false) {
  try {
    const { revalidatePath } = await import('next/cache')
    for (const p of paths) revalidatePath(p)
    if (layout) revalidatePath('/', 'layout')
  } catch {
    // Outside a Next.js request (e.g. seed script): nothing to refresh.
  }
}

export const revalidateCollection =
  (base: string, extra: string[] = []): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req }) => {
    if (req.context?.disableRevalidate) return doc
    const paths = new Set<string>(['/', base, '/sitemap.xml', ...extra])
    if (base && doc?.slug) paths.add(`${base}/${doc.slug}`)
    if (base && previousDoc?.slug && previousDoc.slug !== doc?.slug) paths.add(`${base}/${previousDoc.slug}`)
    await revalidate([...paths])
    return doc
  }

export const revalidateCollectionDelete =
  (base: string, extra: string[] = []): CollectionAfterDeleteHook =>
  async ({ doc, req }) => {
    if (req.context?.disableRevalidate) return doc
    await revalidate(['/', base, '/sitemap.xml', ...extra, ...(doc?.slug ? [`${base}/${doc.slug}`] : [])])
    return doc
  }

/** Site-wide changes (settings, homepage, footer content) refresh every page */
export const revalidateEverything: GlobalAfterChangeHook = async ({ doc, req }) => {
  if (req.context?.disableRevalidate) return doc
  await revalidate([], true)
  return doc
}

export const revalidateEverythingCollection: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (req.context?.disableRevalidate) return doc
  await revalidate([], true)
  return doc
}
