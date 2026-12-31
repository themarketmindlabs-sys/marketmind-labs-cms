import { isSafePreviewPath } from '@/lib/preview'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { payloadClient, getPreviewUser } from '@/lib/payload'

export async function GET(req: Request) {
  const path = new URL(req.url).searchParams.get('path') || '/'

  if (!isSafePreviewPath(path)) {
    return new Response('Invalid path', { status: 400 })
  }

  const user = await getPreviewUser()

  if (!user) {
    return new Response('Please log in to the dashboard.', { status: 401 })
  }

  const privileged = user.roles?.some(
    role => role === 'admin' || role === 'editor'
  )

  if (!privileged) {
    const match = path.match(
      /^\/(insights|services|work|case-studies)\/([a-z0-9-]+)$/
    )

    if (!match || !user.roles?.includes('contributor')) {
      return new Response('Preview access denied.', { status: 403 })
    }

    const routes = {
      insights: 'posts',
      services: 'services',
      work: 'projects',
      'case-studies': 'case-studies',
    } as const

    const collection = routes[match[1] as keyof typeof routes]
    const p = await payloadClient()

    const result = await p.find({
      collection,
      where: { and: [
        { slug: { equals: match[2] } },
        { createdBy: { equals: user.id } },
      ] },
      draft: true,
      overrideAccess: false,
      user,
      depth: 0,
      limit: 1,
    })

    if (!result.docs.length) {
      return new Response('Preview access denied.', { status: 403 })
    }
  }

  ;(await draftMode()).enable()
  redirect(path)
}