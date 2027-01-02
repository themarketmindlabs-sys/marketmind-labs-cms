'use client'
import Link from 'next/link'
import { trackLead } from '@/lib/analytics'
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useSearchParams } from 'next/navigation'

type Kind = 'contact' | 'audit' | 'consultation'
type Props = { kind: Kind; services: string[]; serviceOptions?: ServiceOption[]; whatsapp?: string | null; email: string; defaultService?: string; sourcePage: string }

type ServiceOption = { slug?: string | null; title: string }

function ContactServiceSelection({
  formRef,
  options,
  defaultService
}: {
  formRef: RefObject<HTMLFormElement | null>
  options: ServiceOption[]
  defaultService: string
}) {
  const requested = useSearchParams()?.get('service')?.slice(0, 80) || ''

  useEffect(() => {
    const selected = options.find(
      (option) => option.slug === requested || option.title === requested
    )?.title || defaultService

    const field = formRef.current?.elements.namedItem('service')

    if (field instanceof HTMLSelectElement) {
      field.value = selected
    }
  }, [requested, options, defaultService, formRef])

  return null
}

type Errors = Partial<Record<string, string>>

const required: Record<Kind, string[]> = {
  contact: ['name', 'email', 'phone', 'message'],
  audit: ['name', 'email', 'phone', 'company', 'website'],
  consultation: ['name', 'email', 'phone', 'preferredDate', 'preferredTime'],
}

const submitLabel: Record<Kind, string> = { contact: 'Send Enquiry', audit: 'Request My Free Audit', consultation: 'Request Consultation' }

export function EnquiryForm({ kind, services, serviceOptions, whatsapp, email, defaultService = '', sourcePage }: Props) {
  const formRef = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [serverMsg, setServerMsg] = useState('')
  const today = useMemo(() => {
    const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10)
  }, [])

  const validate = (fd: FormData): Errors => {
    const e: Errors = {}
    const v = (k: string) => String(fd.get(k) ?? '').trim()
    for (const k of required[kind]) if (!v(k)) e[k] = 'This field is required.'
    if (v('name') && v('name').length < 2) e.name = 'Please enter your name.'
    if (v('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) e.email = 'Please enter a valid email address.'
    const digits = v('phone').replace(/\D/g, '')
    if (v('phone') && (digits.length < 10 || digits.length > 15)) e.phone = 'Please enter a valid phone number (10 to 15 digits).'
    if (kind === 'contact' && v('message') && v('message').length < 10) e.message = 'Please tell us a little more (at least 10 characters).'
    if (kind === 'consultation' && v('preferredDate') && v('preferredDate') < today) e.preferredDate = 'Please choose today or a later date.'
    if (!fd.get('consent')) e.consent = 'Please agree so we can reply to your enquiry.'
    return e
  }

  const waText = (fd?: FormData) => {
    const lines = [
      kind === 'audit' ? "Hi MarketMind Labs, I'd like a free marketing audit." : kind === 'consultation' ? "Hi MarketMind Labs, I'd like to book a consultation." : "Hi MarketMind Labs, I'd like to discuss a project.",
    ]
    if (fd) {
      const add = (label: string, k: string) => { const x = String(fd.get(k) ?? '').trim(); if (x) lines.push(`${label}: ${x}`) }
      add('Name', 'name'); add('Business', 'company'); add('Website', 'website'); add('Service', 'service'); add('Date', 'preferredDate'); add('Time', 'preferredTime'); add('Email', 'email'); add('Phone', 'phone')
      const m = String(fd.get('message') ?? fd.get('goals') ?? '').trim(); if (m) lines.push('', m)
    }
    return lines.join('\n')
  }
  const waUrl = (fd?: FormData) => (whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(waText(fd))}` : null)
  const mailUrl = (fd?: FormData) => `mailto:${email}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(waText(fd))}`

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const form = ev.currentTarget
    const fd = new FormData(form)
    const e = validate(fd)
    setErrors(e)
    if (Object.keys(e).length) {
      const first = form.querySelector<HTMLElement>(`[name="${Object.keys(e)[0]}"]`)
      first?.focus()
      return
    }
    setState('sending'); setServerMsg('')
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 15000)
    try {
      const res = await fetch('/api/enquiry', { method: 'POST', body: fd, headers: { Accept: 'application/json' }, signal: ctrl.signal })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        if (data.fields) setErrors(data.fields)
        throw new Error(typeof data.error === 'string' ? data.error : 'send_failed')
      }
      setState('sent')
      try { trackLead(kind) } catch {}
      form.reset()
    } catch (err: any) {
      setState('error')
      setServerMsg(err?.name !== 'AbortError' && err?.message && err.message !== 'send_failed' ? err.message : '')
    } finally {
      clearTimeout(timer)
    }
  }

  const field = (name: string) => ({
    name,
    id: `f-${kind}-${name}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `f-${kind}-${name}-err` : undefined,
  })
  const err = (name: string) => (errors[name] ? <p className="field-error" id={`f-${kind}-${name}-err`}>{errors[name]}</p> : null)
  const req = (name: string) => (required[kind].includes(name) ? <span aria-hidden="true"> *</span> : null)
  const cls = (name: string) => `field${errors[name] ? ' has-error' : ''}`

  if (state === 'sent') {
    return (
      <div className="contact-form form-done" role="status">
        <div className="done-icon" aria-hidden="true">✓</div>
        <h3>Thank you, we've got it.</h3>
        <p>
          {kind === 'audit'
            ? 'We’ll review your business and come back with your free audit within 2 to 3 working days.'
            : kind === 'consultation'
              ? 'We’ll confirm your consultation time by phone, WhatsApp or email within one working day.'
              : 'We’ll get back to you within one working day.'}
        </p>
        <button type="button" className="btn btn-ghost" onClick={() => setState('idle')}>Send another message</button>
      </div>
    )
  }

  return (
    <form ref={formRef} className="contact-form" noValidate onSubmit={onSubmit} aria-busy={state === 'sending'}>
      <input type="hidden" name="type" value={kind} />
      <input type="hidden" name="sourcePage" value={sourcePage} />
      <div className="form-row two">
        <div className={cls('name')}>
          <label htmlFor={`f-${kind}-name`}>Your name{req('name')}</label>
          <input {...field('name')} type="text" autoComplete="name" maxLength={80} />
          {err('name')}
        </div>
        <div className={cls('company')}>
          <label htmlFor={`f-${kind}-company`}>Business name{req('company')}</label>
          <input {...field('company')} type="text" autoComplete="organization" maxLength={120} />
          {err('company')}
        </div>
      </div>
      <div className="form-row two">
        <div className={cls('email')}>
          <label htmlFor={`f-${kind}-email`}>Email{req('email')}</label>
          <input {...field('email')} type="email" autoComplete="email" maxLength={120} />
          {err('email')}
        </div>
        <div className={cls('phone')}>
          <label htmlFor={`f-${kind}-phone`}>Phone / WhatsApp{req('phone')}</label>
          <input {...field('phone')} type="tel" autoComplete="tel" inputMode="tel" maxLength={20} placeholder="+91" />
          {err('phone')}
        </div>
      </div>

      {kind === 'audit' && (
        <div className={cls('website')}>
          <label htmlFor={`f-${kind}-website`}>Website or main social media profile{req('website')}</label>
          <input {...field('website')} type="text" inputMode="url" maxLength={200} placeholder="https://" />
          {err('website')}
        </div>
      )}

      <div className={cls('service')}>
        <label htmlFor={`f-${kind}-service`}>{kind === 'audit' ? 'Which area should we audit?' : 'What do you need help with?'}</label>
        <select {...field('service')} defaultValue={defaultService}>
          <option value="">{kind === 'audit' ? 'Complete marketing audit' : 'Choose a service (optional)'}</option>
          {services.map((s) => <option key={s}>{s}</option>)}
          <option>Not sure yet / Multiple services</option>
        </select>
        {kind === 'contact' && serviceOptions && (
          <Suspense fallback={null}>
            <ContactServiceSelection
              formRef={formRef}
              options={serviceOptions}
              defaultService={defaultService}
            />
          </Suspense>
        )}
      </div>

      {kind === 'consultation' && (
        <div className="form-row three">
          <div className={cls('preferredDate')}>
            <label htmlFor={`f-${kind}-preferredDate`}>Preferred date{req('preferredDate')}</label>
            <input {...field('preferredDate')} type="date" min={today} />
            {err('preferredDate')}
          </div>
          <div className={cls('preferredTime')}>
            <label htmlFor={`f-${kind}-preferredTime`}>Preferred time{req('preferredTime')}</label>
            <select {...field('preferredTime')} defaultValue="">
              <option value="">Choose a time</option>
              <option>Morning (10 am – 12 pm)</option>
              <option>Afternoon (12 – 3 pm)</option>
              <option>Late afternoon (3 – 6 pm)</option>
            </select>
            {err('preferredTime')}
          </div>
          <div className={cls('meetingMode')}>
            <label htmlFor={`f-${kind}-meetingMode`}>How should we meet?</label>
            <select {...field('meetingMode')} defaultValue="Phone call">
              <option>Phone call</option>
              <option>WhatsApp call</option>
              <option>Google Meet</option>
              <option>In person (Vadodara)</option>
            </select>
          </div>
        </div>
      )}

      {kind === 'audit' ? (
        <div className={cls('goals')}>
          <label htmlFor={`f-${kind}-goals`}>Your goals or biggest marketing challenge</label>
          <textarea {...field('goals')} rows={4} maxLength={2000} />
        </div>
      ) : (
        <div className={cls('message')}>
          <label htmlFor={`f-${kind}-message`}>{kind === 'consultation' ? 'What would you like to discuss?' : 'Tell us about your project'}{req('message')}</label>
          <textarea {...field('message')} rows={5} maxLength={2000} />
          {err('message')}
        </div>
      )}

      <div className="hp" aria-hidden="true">
        <label htmlFor={`f-${kind}-hp`}>Leave this empty</label>
        <input id={`f-${kind}-hp`} name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="check">
        <input type="checkbox" name="consent" value="yes" aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? `f-${kind}-consent-err` : undefined} />
        <span>I agree to be contacted about my enquiry, as described in the <Link href="/privacy-policy">Privacy Policy</Link>.</span>
      </label>
      {err('consent')}

      <div className="form-actions">
        <button className={`btn btn-primary${state === 'sending' ? ' is-loading' : ''}`} type="submit" disabled={state === 'sending'}>
          <span className="btn-label">{state === 'sending' ? 'Sending…' : submitLabel[kind]}</span>
          <span className="spinner" aria-hidden="true" />
        </button>
        {whatsapp && (
          <a className="btn btn-ghost" href={waUrl() ?? '#'} target="_blank" rel="noopener" onClick={(e) => { const u = formRef.current ? waUrl(new FormData(formRef.current)) : null; if (u) (e.currentTarget as HTMLAnchorElement).href = u }}>
            Send via WhatsApp instead
          </a>
        )}
      </div>
      <div className="form-status" role="status" aria-live="polite">
        {state === 'error' && (
          <div className="err">
            {serverMsg ? `${serverMsg} ` : ''}We couldn't send your message right now. Please{' '}
            {whatsapp && <><a href={formRef.current ? waUrl(new FormData(formRef.current)) ?? '#' : '#'} target="_blank" rel="noopener">send it on WhatsApp</a> or </>}
            <a href={formRef.current ? mailUrl(new FormData(formRef.current)) : `mailto:${email}`}>by email</a>. Your details are already filled in.
          </div>
        )}
      </div>
    </form>
  )
}
