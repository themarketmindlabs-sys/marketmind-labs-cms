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
  lastTrackedLocation = currentAnalyticsLocation()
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


export function trackContactClick(event: MouseEvent) {
  if (!isPublicAnalyticsPage() ||
      readConsent() !== 'accepted' ||
      !document.getElementById('mm-gtm')) return

  if (!(event.target instanceof Element)) return

  const link = event.target.closest('a[href]')
  if (!link) return

  const href = link.getAttribute('href')
  if (!href) return

  let eventName: string | undefined

  try {
    const url = new URL(href, window.location.href)

    if (url.protocol === 'tel:') {
      eventName = 'phone_click'
    } else if (url.protocol === 'mailto:') {
      eventName = 'email_click'
    } else if (
      url.protocol === 'whatsapp:' ||
      (
        url.protocol === 'https:' &&
        ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com']
          .includes(url.hostname)
      )
    ) {
      eventName = 'whatsapp_click'
    }
  } catch {
    return
  }

  if (!eventName) return

  const w = window as AnalyticsWindow

  w.dataLayer?.push({
    event: eventName,
    source_path: window.location.pathname,
  })
}

let lastTrackedLocation: string | null = null

function currentAnalyticsLocation(): string {
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  return window.location.origin + path
}

export function trackPageNavigation() {
  if (
    !isPublicAnalyticsPage() ||
    readConsent() !== 'accepted' ||
    !document.getElementById('mm-gtm')
  ) return

  const location = currentAnalyticsLocation()
  const previous = lastTrackedLocation

  if (previous === location) return

  lastTrackedLocation = location

  if (!previous) return

  const w = window as AnalyticsWindow

  w.dataLayer?.push({
    event: 'mm_page_view',
    page_location: location,
    page_referrer: previous,
  })
}