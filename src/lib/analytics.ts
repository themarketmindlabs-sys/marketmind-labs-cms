export const CONSENT_KEY = 'mm-analytics-consent-v1'
const CONTAINER_ID = 'GTM-KZW9CXVR'

type AnalyticsWindow = Window & {
  dataLayer?: unknown[]
  'ga-disable-G-QNM0QG52LV'?: boolean
}

export type Consent = 'accepted' | 'rejected'

export function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY)
    return value === 'accepted' || value === 'rejected'
      ? value : null
  } catch {
    return null
  }
}

export function isPublicAnalyticsPage() {
  if (typeof window === 'undefined') return false

  if (window.location.hostname !== 'marketmindlabs.in') {
    return false
  }

  const path = window.location.pathname.replace(/\/$/, '') || '/'

  return [
    '/', '/about', '/services', '/work', '/contact',
    '/free-marketing-audit', '/book-a-consultation',
    '/privacy-policy', '/terms', '/case-studies', '/insights'
  ].includes(path) ||
    /^\/(services|work|case-studies|insights)\/[a-z0-9/-]+$/.test(path)
}

export function loadAnalytics() {
  if (!isPublicAnalyticsPage() || readConsent() !== 'accepted') return
  if (document.getElementById('mm-gtm')) return

  const w = window as AnalyticsWindow
  w['ga-disable-G-QNM0QG52LV'] = false
  const layer = w.dataLayer = w.dataLayer || []

  function gtag(..._args: unknown[]) {
    layer.push(arguments)
  }

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })

  gtag('consent', 'update', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })

  layer.push({
    'gtm.start': Date.now(),
    event: 'gtm.js',
  })

  const script = document.createElement('script')
  script.id = 'mm-gtm'
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtm.js?id=' + CONTAINER_ID
  document.head.appendChild(script)
}

export function stopAnalytics() {
  const w = window as AnalyticsWindow
  w['ga-disable-G-QNM0QG52LV'] = true

  if (document.getElementById('mm-gtm')) {
    window.location.reload()
  }
}

export function trackLead(kind: 'contact' | 'audit' | 'consultation') {
  if (!isPublicAnalyticsPage() || readConsent() !== 'accepted') return

  const w = window as AnalyticsWindow

  if (document.getElementById('mm-gtm')) {
    w.dataLayer?.push({
      event: 'generate_lead',
      lead_type: kind,
    })
  }
}
