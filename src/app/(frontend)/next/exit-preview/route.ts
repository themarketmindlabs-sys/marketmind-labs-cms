import { isSafePreviewPath } from '@/lib/preview'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export async function GET(req: Request) {
  ;(await draftMode()).disable()
  const path = new URL(req.url).searchParams.get('path') || '/'
  redirect(isSafePreviewPath(path) ? path : '/')
}
