import { withPayload } from '@payloadcms/next/withPayload'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('.', import.meta.url))
const blobHost = process.env.BLOB_HOSTNAME

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https:",
  "connect-src 'self' https:",
  "media-src 'self' blob: https:",
  "worker-src 'self' blob:",
  "frame-src 'self' https:",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const privateHeaders = [
  {
    key: 'Cache-Control',
    value: 'private, no-store, no-cache, max-age=0, must-revalidate',
  },
  {
    key: 'X-Robots-Tag',
    value: 'noindex, nofollow',
  },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,

  turbopack: {
    root: projectRoot,
  },

  outputFileTracingRoot: projectRoot,

  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
      },
      ...(blobHost
        ? [{ protocol: 'https', hostname: blobHost }]
        : []),
    ],
    localPatterns: [
      { pathname: '/api/media/file/**' },
      { pathname: '/assets/**' },
    ],
  },

  async headers() {
    const security = [
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
      },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
      },
      {
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains; preload',
      },
      {
        key: 'X-Frame-Options',
        value: 'SAMEORIGIN',
      },
      {
        key: 'Content-Security-Policy',
        value: csp,
      },
    ]

    return [
      {
        source: '/:path*',
        headers: security,
      },
      {
        source: '/admin/:path*',
        headers: privateHeaders,
      },
      {
        source: '/account/:path*',
        headers: privateHeaders,
      },
      {
        source: '/api/auth/:path*',
        headers: privateHeaders,
      },
      {
        source: '/signin',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/signup',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/verify-email',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
      {
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
}

export default withPayload(nextConfig, {
  devBundleServerPackages: false,
})