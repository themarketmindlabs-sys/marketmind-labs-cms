'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  CONSENT_KEY,
  readConsent,
  isPublicAnalyticsPage,
  loadAnalytics,
  stopAnalytics,
  trackContactClick,
  trackPageNavigation,
  type Consent,
} from '@/lib/analytics'
import './analytics-consent.css'

export function AnalyticsConsent() {
  const pathname = usePathname()
  const [eligible, setEligible] = useState(false)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    const sync = () => {
      const allowed = isPublicAnalyticsPage()
      const choice = readConsent()

      setEligible(allowed)
      setOpen(allowed && choice === null)

      if (allowed && choice === 'accepted') {
        loadAnalytics()
        trackPageNavigation()
      } else {
        stopAnalytics()
      }
    }

    sync()

    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', sync)

    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', sync)
    }
  }, [pathname])

  useEffect(() => {
    document.addEventListener('click', trackContactClick, true)

    return () => {
      document.removeEventListener('click', trackContactClick, true)
    }
  }, [])

  function choose(choice: Consent) {
    try {
      localStorage.setItem(CONSENT_KEY, choice)
      setError(false)
      setOpen(false)

      if (choice === 'accepted') {
        loadAnalytics()
        trackPageNavigation()
      } else {
        stopAnalytics()
      }
    } catch {
      setError(true)
    }
  }

  if (!eligible) return null

  if (!open) {
    return (
      <button
        type="button"
        className="mm-cookie-settings"
        onClick={() => setOpen(true)}
      >
        Cookie settings
      </button>
    )
  }

  return (
    <aside
      className="mm-cookie-panel"
      aria-label="Analytics cookie preferences"
    >
      <h2>Your privacy choices</h2>
      <p>
        We use optional analytics to understand website performance
        and improve your experience. You can change your preferences
        at any time.
      </p>

      <Link href="/privacy-policy">Privacy Policy</Link>

      {error && (
        <p role="alert">
          Your preference could not be saved. Analytics is not enabled
          without a saved acceptance.
        </p>
      )}

      <div className="mm-cookie-actions">
        <button
          type="button"
          onClick={() => choose('accepted')}
        >
          Accept analytics
        </button>
        <button
          type="button"
          onClick={() => choose('rejected')}
        >
          Reject optional
        </button>
      </div>
    </aside>
  )
}
