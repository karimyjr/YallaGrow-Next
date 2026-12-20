// src/components/Analytics.tsx
//
// Google Analytics loader, gated on cookie consent.
//
// GDPR / ePrivacy require non-essential cookies (analytics counts) to
// wait for explicit user opt-in. The <Script> tags here only mount AFTER
// `yg_cookie_consent` in localStorage reads 'accepted'. Until then, the
// GA request never fires — no _ga cookie set, no hit sent.
//
// Flow:
//   1. On mount, read consent from localStorage.
//   2. If 'accepted', load gtag.
//   3. Listen for the 'yg-cookie-consent' CustomEvent that CookieBanner
//      fires when the user clicks Accept, so we can activate immediately
//      without a page reload.
//   4. If the user declines (or ignores and returns later), we never load.
//
// anonymize_ip is kept on for defence-in-depth even post-consent.
'use client'
import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'

const GA_ID = 'G-HYJM165KQK'
const CONSENT_KEY = 'yg_cookie_consent'

interface GtagWindow extends Window {
  gtag?: (command: string, action: string, params?: Record<string, unknown>) => void
}

function AnalyticsInner() {
  const pathname = usePathname()
  const [consented, setConsented] = useState(false)

  useEffect(() => {
    // Read initial consent state from localStorage.
    try {
      if (localStorage.getItem(CONSENT_KEY) === 'accepted') setConsented(true)
    } catch {
      // localStorage can throw in certain privacy modes — treat as declined.
    }

    const handler = (e: Event) => {
      const value = (e as CustomEvent<string>).detail
      setConsented(value === 'accepted')
    }
    window.addEventListener('yg-cookie-consent', handler)
    return () => window.removeEventListener('yg-cookie-consent', handler)
  }, [])

  useEffect(() => {
    if (!consented || !pathname) return
    const w = window as GtagWindow
    if (typeof w.gtag === 'function') {
      w.gtag('config', GA_ID, { page_path: pathname })
    }
  }, [pathname, consented])

  if (!consented) return null

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', {
            page_path: window.location.pathname,
            anonymize_ip: true,
          });
        `}
      </Script>
    </>
  )
}

export default function Analytics() {
  return (
    <Suspense fallback={null}>
      <AnalyticsInner />
    </Suspense>
  )
}
