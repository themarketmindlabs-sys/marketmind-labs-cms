/**
 * Social media platforms supported by the website and the dashboard.
 *
 * To add a platform later: add one entry here (key, label, allowed hosts, path rule,
 * example and an icon path), then run `npm run migrate:create add-<platform>`.
 * The dashboard fields, validation, footer, Contact page, About page and structured data
 * all read from this list, so nothing else needs to change.
 *
 * Icons: official brand glyphs from Simple Icons (CC0), 24x24 viewBox.
 */
export type SocialPlatform = {
  key: string
  label: string
  /** Allowed hostnames (exact match, lower case). A leading "*." allows any subdomain. */
  hosts: string[]
  /** The path must match this, so links point to a profile rather than the home page, login or share pages */
  path: RegExp
  example: string
  icon: string
}

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    key: 'facebook',
    label: 'Facebook',
    hosts: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'business.facebook.com', 'fb.com', 'www.fb.com'],
    path: /^\/(?!(?:login|sharer|share|dialog|plugins|help|policies|privacy|settings|home\.php)(?:[/.?]|$))[^\s]+$/i,
    example: 'https://www.facebook.com/yourpage',
    icon: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    hosts: ['instagram.com', 'www.instagram.com'],
    path: /^\/(?!(?:accounts|explore|p|reel|reels|stories|direct|about|legal)(?:\/|$))[A-Za-z0-9._]{1,30}\/?$/,
    example: 'https://www.instagram.com/yourhandle',
    icon: 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    hosts: ['linkedin.com', 'www.linkedin.com', '*.linkedin.com'],
    path: /^\/(?:company|in|school|showcase)\/[^/\s]+\/?$/i,
    example: 'https://www.linkedin.com/company/yourcompany',
    icon: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  },
  {
    key: 'x',
    label: 'X (Twitter)',
    hosts: ['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com'],
    path: /^\/(?!(?:home|login|signup|i|intent|share|search|explore|settings|messages|notifications|tos|privacy)(?:\/|$))[A-Za-z0-9_]{1,15}\/?$/,
    example: 'https://x.com/yourhandle',
    icon: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    hosts: ['youtube.com', 'www.youtube.com', 'm.youtube.com'],
    path: /^\/(?:@[A-Za-z0-9._-]{3,30}|channel\/UC[A-Za-z0-9_-]{22}|c\/[^/\s]+|user\/[^/\s]+)\/?$/,
    example: 'https://www.youtube.com/@yourchannel',
    icon: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
]

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// "*.linkedin.com" allows only a 2-3 letter country subdomain such as in.linkedin.com
const hostAllowed = (host: string, hosts: string[]) =>
  hosts.some((h) => (h.startsWith('*.') ? new RegExp(`^[a-z]{2,3}${escapeRe(h.slice(1))}$`).test(host) : host === h))

/** Adds https:// if missing and trims spaces. Returns '' for empty input. */
export function normaliseSocialUrl(value: unknown): string {
  const v = String(value ?? '').trim()
  if (!v) return ''
  return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v.replace(/^\/+/, '')}`
}

/** Returns an error message, or null if the URL is a valid profile link for this platform */
export function checkSocialUrl(platform: SocialPlatform, value: unknown): string | null {
  const v = normaliseSocialUrl(value)
  if (!v) return null
  if (v.length > 300) return 'This link is too long.'
  let u: URL
  try { u = new URL(v) } catch { return 'This is not a valid web address.' }
  if (u.protocol !== 'https:') return 'The link must start with https://'
  if (u.username || u.password || u.port) return 'This link format is not allowed.'
  const host = u.hostname.toLowerCase()
  if (!hostAllowed(host, platform.hosts)) return `Only official ${platform.label} links are accepted (${platform.hosts.filter((h) => !h.startsWith('*'))[0]}).`
  if (!platform.path.test(u.pathname)) return `Link to the ${platform.label} profile or page itself, like ${platform.example}`
  return null
}

export type SocialLink = { key: string; label: string; url: string; icon: string }

/** Turns saved settings into the list shown on the website: only switched on, non-empty and valid links */
export function publicSocialLinks(data: Record<string, any> | null | undefined): SocialLink[] {
  if (!data) return []
  const out: SocialLink[] = []
  for (const p of SOCIAL_PLATFORMS) {
    const entry = data[p.key]
    if (!entry?.enabled) continue
    const url = normaliseSocialUrl(entry.url)
    if (!url || checkSocialUrl(p, url)) continue
    out.push({ key: p.key, label: p.label, url: new URL(url).toString(), icon: p.icon })
  }
  return out
}
