import { NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { payloadClient, getSettings } from '@/lib/payload'

export const dynamic = 'force-dynamic'

const TYPES = ['contact', 'audit', 'consultation'] as const
type Kind = (typeof TYPES)[number]
const LABEL: Record<Kind, string> = { contact: 'Contact enquiry', audit: 'Free marketing audit request', consultation: 'Consultation booking request' }

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max)
const oneLine = (v: string) => v.replace(/[\r\n\t]+/g, ' ')

export async function POST(req: Request) {
  // Only accept same-site form posts
  const origin = req.headers.get('origin')
  const host = req.headers.get('host')
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 403 })
  }

  let fd: FormData
  try {
    fd = await req.formData()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid form data.' }, { status: 400 })
  }

  // Honeypot: bots fill hidden fields. Pretend success, store nothing.
  if (clean(fd.get('company_website'), 200)) return NextResponse.json({ ok: true })

  const type = clean(fd.get('type'), 20) as Kind
  if (!TYPES.includes(type)) return NextResponse.json({ ok: false, error: 'Unknown form.' }, { status: 400 })

  const data = {
    type,
    name: oneLine(clean(fd.get('name'), 80)),
    company: oneLine(clean(fd.get('company'), 120)),
    email: oneLine(clean(fd.get('email'), 120)).toLowerCase(),
    phone: oneLine(clean(fd.get('phone'), 20)),
    service: oneLine(clean(fd.get('service'), 80)),
    website: oneLine(clean(fd.get('website'), 200)),
    goals: clean(fd.get('goals'), 2000),
    preferredDate: oneLine(clean(fd.get('preferredDate'), 20)),
    preferredTime: oneLine(clean(fd.get('preferredTime'), 40)),
    meetingMode: oneLine(clean(fd.get('meetingMode'), 40)),
    message: clean(fd.get('message'), 2000),
    sourcePage: oneLine(clean(fd.get('sourcePage'), 120)),
  }

  // Server-side validation (never trust the browser)
  const fields: Record<string, string> = {}
  if (data.name.length < 2) fields.name = 'Please enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) fields.email = 'Please enter a valid email address.'
  const digits = data.phone.replace(/\D/g, '')
  if (digits.length < 10 || digits.length > 15) fields.phone = 'Please enter a valid phone number.'
  if (type === 'contact' && data.message.length < 10) fields.message = 'Please tell us a little more.'
  if (type === 'audit') {
    if (!data.company) fields.company = 'This field is required.'
    if (!data.website) fields.website = 'This field is required.'
  }
  if (type === 'consultation') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.preferredDate)) fields.preferredDate = 'Please choose a date.'
    if (!data.preferredTime) fields.preferredTime = 'Please choose a time.'
  }
  if (!fd.get('consent')) fields.consent = 'Consent is required.'
  if (Object.keys(fields).length) {
    return NextResponse.json({ ok: false, error: 'Please check the highlighted fields.', fields }, { status: 422 })
  }

  const payload = await payloadClient()

  // Rate limit: one submission per 30 s and 10 per day from the same address
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
  const ipHash = createHash('sha256').update(`${ip}:${process.env.PAYLOAD_SECRET}`).digest('hex').slice(0, 32)
  const since = (ms: number) => new Date(Date.now() - ms).toISOString()
  const [recent, today] = await Promise.all([
    payload.count({ collection: 'enquiries', where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: since(30_000) } }] }, overrideAccess: true }),
    payload.count({ collection: 'enquiries', where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: since(86_400_000) } }] }, overrideAccess: true }),
  ])
  if (recent.totalDocs > 0 || today.totalDocs >= 10) {
    return NextResponse.json({ ok: false, error: 'Please wait a little before sending again.' }, { status: 429 })
  }

  let doc
  try {
    doc = await payload.create({ collection: 'enquiries', data: { ...data, ipHash, status: 'new' }, overrideAccess: true })
  } catch (e) {
    payload.logger.error({ err: e }, 'Could not save enquiry')
    return NextResponse.json({ ok: false, error: 'Our server could not save the message.' }, { status: 500 })
  }

  // Email alert (best effort: the enquiry is already saved in the dashboard)
  try {
    const settings = await getSettings()
    const to = (settings.notificationEmails || settings.email || '').split(',').map((s) => s.trim()).filter(Boolean)
    if (to.length && process.env.SMTP_HOST) {
      const lines = [
        `${LABEL[type]} from the MarketMind Labs website`,
        '------------------------------------------',
        `Name:      ${data.name}`,
        `Business:  ${data.company || '-'}`,
        `Email:     ${data.email}`,
        `Phone:     ${data.phone}`,
        `Service:   ${data.service || '-'}`,
        data.website && `Website:   ${data.website}`,
        data.preferredDate && `Date:      ${data.preferredDate} (${data.preferredTime}, ${data.meetingMode})`,
        '------------------------------------------',
        data.message || data.goals || '',
        '',
        `Open in dashboard: ${process.env.NEXT_PUBLIC_SERVER_URL}/admin/collections/enquiries/${doc.id}`,
      ].filter((l): l is string => typeof l === 'string')
      await payload.sendEmail({ to, replyTo: `${data.name} <${data.email}>`, subject: `${LABEL[type]}: ${data.name}`, text: lines.join('\n') })
      await payload.update({ collection: 'enquiries', id: doc.id, data: { emailSent: true }, overrideAccess: true })
    }
  } catch (e) {
    payload.logger.warn({ err: e }, 'Enquiry saved but email alert failed')
  }

  return NextResponse.json({ ok: true })
}
