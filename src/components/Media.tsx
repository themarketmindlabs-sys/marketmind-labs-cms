import Image from 'next/image'
import { mediaUrl } from '@/lib/seo'
import type { Media as MediaDoc } from '@/payload-types'

type Props = {
  media: MediaDoc | number | string | null | undefined
  size?: 'thumb' | 'card' | 'wide' | 'og' | 'original'
  sizes?: string
  priority?: boolean
  className?: string
  fill?: boolean
}

/** Responsive, lazy-loaded image or video from the media library */
export function Media({ media, size = 'card', sizes = '(max-width: 640px) 100vw, 50vw', priority, className, fill }: Props) {
  if (!media || typeof media !== 'object' || !media.url) return null
  if (media.mimeType?.startsWith('video/')) {
    return (
      <video className={className} src={media.url} controls preload="metadata" playsInline aria-label={media.alt}>
        {media.alt}
      </video>
    )
  }
  const s = (media.sizes as any)?.[size]
  const src = mediaUrl(media, size === 'original' ? undefined : size)
  if (!src) return null
  const width = s?.width || media.width || 1200
  const height = s?.height || media.height || 800
  return fill ? (
    <Image unoptimized={src.startsWith('/api/media/file/')} className={className} src={src} alt={media.alt || ''} fill sizes={sizes} priority={priority} style={{ objectFit: 'cover', objectPosition: `${media.focalX ?? 50}% ${media.focalY ?? 50}%` }} />
  ) : (
    <Image unoptimized={src.startsWith('/api/media/file/')} className={className} src={src} alt={media.alt || ''} width={width} height={height} sizes={sizes} priority={priority} />
  )
}
