'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Icon } from './Icons'

export default function CookieBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('yg_cookie_consent')
    if (!consent) setTimeout(() => setShow(true), 1500)
  }, [])

  // Fire a CustomEvent so components like Analytics.tsx (GA loader) can
  // react immediately without a page reload. The 'detail' carries the
  // chosen state so listeners don't have to re-read localStorage.
  const setConsent = (value: 'accepted' | 'declined') => {
    try { localStorage.setItem('yg_cookie_consent', value) } catch { /* privacy mode */ }
    try { window.dispatchEvent(new CustomEvent('yg-cookie-consent', { detail: value })) } catch {}
    setShow(false)
  }
  const accept = () => setConsent('accepted')
  const decline = () => setConsent('declined')

  if (!show) return null

  return (
    <div style={{
      position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
      background: 'rgba(6,12,20,0.97)', border: '1px solid var(--glass-border)',
      backdropFilter: 'blur(24px)', borderRadius: '16px', padding: '20px 24px',
      zIndex: 9000, display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap',
      maxWidth: '680px', width: 'calc(100% - 40px)', boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
    }}>
      <p style={{ fontSize: '0.78rem', color: 'rgba(249,253,254,0.65)', lineHeight: 1.6, flex: 1, minWidth: '220px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ color: 'var(--sky)', flexShrink: 0, display: 'inline-flex' }}><Icon name="cookie" size={18} /></span>
        <span>We use essential cookies to run the site, and (with your consent) Google Analytics to understand what&apos;s working. Details in our{' '}
        <Link href="/cookies" style={{ color: 'var(--sky)' }}>Cookie Policy</Link>.</span>
      </p>
      <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
        <button onClick={decline} style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 600, border: '1px solid var(--glass-border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'var(--cursor-link)' }}>
          Decline
        </button>
        <button onClick={accept} className="btn-primary" style={{ padding: '8px 20px' }}>
          Accept All
        </button>
      </div>
    </div>
  )
}
