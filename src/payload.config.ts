import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Posts } from './collections/Posts'
import { Categories, Tags } from './collections/Taxonomy'
import { Services } from './collections/Services'
import { Projects } from './collections/Projects'
import { CaseStudies } from './collections/CaseStudies'
import { Testimonials } from './collections/Testimonials'
import { FAQs, Industries, Pages } from './collections/Simple'
import { Enquiries } from './collections/Enquiries'
import { SocialMedia } from './globals/SocialMedia'
import { SiteSettings } from './globals/SiteSettings'
import { Homepage } from './globals/Homepage'
import { AboutPage } from './globals/AboutPage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

if (!process.env.PAYLOAD_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('PAYLOAD_SECRET is not set. Add it to your environment variables.')
}

const smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)

export default buildConfig({
  serverURL,
  secret: process.env.PAYLOAD_SECRET || 'dev-only-secret-change-me',
  admin: {
    avatar: 'default', // no Gravatar calls to third parties
    user: Users.slug,
    meta: {
      titleSuffix: ' · MarketMind Labs CMS',
      icons: [{ rel: 'icon', type: 'image/png', url: '/assets/img/icon-32.png' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Logo#Logo',
        Icon: '/components/admin/Logo#Icon',
      },
      beforeDashboard: ['/components/admin/Welcome#Welcome'],
    },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 820, height: 1180 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Posts, Categories, Tags, Services, Projects, CaseStudies, Testimonials, FAQs, Industries, Pages, Media, Enquiries, Users],
  globals: [Homepage, AboutPage, SiteSettings, SocialMedia],
  editor: lexicalEditor(),
  db: postgresAdapter({
    pool: {
      connectionString: (() => {
        const connectionString = process.env.DATABASE_URI || ''
        if (!connectionString) return connectionString

        const url = new URL(connectionString)

        if (url.hostname.endsWith('.neon.tech')) {
          url.searchParams.set('sslmode', 'verify-full')
          url.searchParams.delete('uselibpqcompat')
          return url.toString()
        }

        return connectionString
      })(),
    },
    // Auto-sync the schema only while developing locally (`npm run dev`). Everything else, including
    // `npm run seed` and builds, uses migrations, so scripts can never alter the production schema.
    push: process.env.NODE_ENV === 'development',
  }),
  sharp,
  upload: { limits: { fileSize: 50 * 1024 * 1024 } },
  cors: [serverURL],
  csrf: [serverURL],
  graphQL: { disable: true }, // REST + Local API only: smaller attack surface
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  email: smtpConfigured
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || process.env.SMTP_USER!,
        defaultFromName: 'MarketMind Labs Website',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 465),
          secure: Number(process.env.SMTP_PORT || 465) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  // Scheduled publishing: Vercel Cron calls /api/payload-jobs/run every few minutes
  jobs: {
    access: {
      run: ({ req }) => {
        if (req.user) return true
        const auth = req.headers.get('authorization')
        return Boolean(process.env.CRON_SECRET) && auth === `Bearer ${process.env.CRON_SECRET}`
      },
    },
    tasks: [],
  },
  plugins: [
    s3Storage({
      enabled: Boolean(
        process.env.MEDIA_S3_ENDPOINT &&
        process.env.MEDIA_S3_ACCESS_KEY_ID &&
        process.env.MEDIA_S3_SECRET_ACCESS_KEY
      ),
      collections: { media: true },
      bucket: process.env.MEDIA_S3_BUCKET || 'marketmind-media',
      config: {
        region: process.env.MEDIA_S3_REGION || 'ap-southeast-1',
        endpoint: process.env.MEDIA_S3_ENDPOINT,
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.MEDIA_S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.MEDIA_S3_SECRET_ACCESS_KEY || '',
        },
        requestChecksumCalculation: 'WHEN_REQUIRED',
        responseChecksumValidation: 'WHEN_REQUIRED',
      },
      clientUploads: false,
    }),
  ],
})
