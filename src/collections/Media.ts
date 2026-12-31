import type { CollectionConfig } from 'payload'
import { adminOrEditor, canWriteContent } from '../access'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Media file', plural: 'Media library' },
  admin: { group: 'Content', description: 'Images and videos used across the website.' },
  access: {
    read: () => true,
    create: canWriteContent,
    update: canWriteContent,
    delete: adminOrEditor,
  },
  upload: {
    // Local folder in development; Vercel Blob in production (see payload.config.ts)
    staticDir: path.resolve(dirname, '../../media'),
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm'],
    focalPoint: true,
    formatOptions: { format: 'webp', options: { quality: 82 } },
    resizeOptions: { width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true },
    imageSizes: [
      { name: 'thumb', width: 480, height: 320, position: 'centre', formatOptions: { format: 'webp', options: { quality: 78 } } },
      { name: 'card', width: 960, height: 640, position: 'centre', formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'wide', width: 1600, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'og', width: 1200, height: 630, position: 'centre', formatOptions: { format: 'jpeg', options: { quality: 82 } } },
    ],
    adminThumbnail: 'thumb',
  },
  hooks: {
    beforeOperation: [
      ({ req, operation }) => {
        // Reject very large uploads early (50 MB for video, 12 MB for images)
        const file = req.file
        if ((operation === 'create' || operation === 'update') && file) {
          const isVideo = file.mimetype?.startsWith('video/')
          const max = (isVideo ? 50 : 12) * 1024 * 1024
          if (file.size > max) throw new Error(`File is too large. Maximum is ${isVideo ? 50 : 12} MB.`)
        }
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Alt text',
      admin: { description: 'Describe the image for people who cannot see it, and for Google.' },
    },
    { name: 'caption', type: 'text' },
  ],
}
