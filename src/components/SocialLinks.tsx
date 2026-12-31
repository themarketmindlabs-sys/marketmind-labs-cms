import type { SocialLink } from '@/lib/social'

type Props = { links: SocialLink[]; label?: string; className?: string; size?: 'sm' | 'md' }

/** Official platform icons linking to MarketMind Labs profiles. Renders nothing when no platform is switched on. */
export function SocialLinks({ links, label = 'MarketMind Labs on social media', className = '', size = 'md' }: Props) {
  if (!links.length) return null
  return (
    <ul className={`social-icons social-icons-${size} ${className}`.trim()} aria-label={label}>
      {links.map((l) => (
        <li key={l.key}>
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer me"
            className={`social-icon social-${l.key}`}
            aria-label={`MarketMind Labs on ${l.label} (opens in a new tab)`}
            title={l.label}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path fill="currentColor" d={l.icon} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  )
}
