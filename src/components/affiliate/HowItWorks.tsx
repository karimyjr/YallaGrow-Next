'use client'
// HowItWorks — a short, dismissible explainer card. The affiliate sees
// it on their first visit to each feature; a small ✕ hides it per-browser.
// Use this liberally — if a new affiliate could get confused on a screen,
// drop one of these at the top of it.
//
// localStorage key: yg-hiw-<id>. Resetting is one line in devtools so no
// "undismiss" button needed on the UI.

import { useSyncExternalStore } from 'react'

const STORAGE = 'yg-hiw-'

// SSR-safe read of the localStorage dismissal flag via useSyncExternalStore.
// Avoids the React 19 "no setState in effect" lint and prevents a flash
// of the banner before hydration on users who already dismissed.
function subscribeStorage(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}
function makeGetSnapshot(id: string): () => '1' | '0' {
  return () => {
    try { return localStorage.getItem(STORAGE + id) === '1' ? '1' : '0' }
    catch { return '0' }
  }
}
function getServerSnapshot(): '1' { return '1' }  // SSR: assume dismissed — avoids flash

export interface HowItWorksProps {
  /** Stable id used as the localStorage key (yg-hiw-<id>). */
  id: string
  title: string
  /** Each bullet is a short, concrete instruction. Keep to 4-6 max. */
  bullets: string[]
  /** Optional accent color. Defaults to sky. */
  accent?: string
  /** Set true to force it visible even if the user dismissed before —
   *  use on major updates when the explainer meaningfully changed. */
  force?: boolean
}

export default function HowItWorks({ id, title, bullets, accent = '#10a1db', force }: HowItWorksProps) {
  const stored = useSyncExternalStore(subscribeStorage, makeGetSnapshot(id), getServerSnapshot)
  // force overrides stored dismissal; otherwise respect the flag.
  const dismissed = !force && stored === '1'

  const dismiss = () => {
    try { localStorage.setItem(STORAGE + id, '1') } catch { /* private mode */ }
    // Force a re-render so the banner hides without a hard reload. The
    // snapshot above will now read '1'; dispatching a storage event in
    // the same tab triggers useSyncExternalStore to re-pull.
    window.dispatchEvent(new Event('storage'))
    // Also drop a tiny nudge for subscribers that only listen to it.
    setTimeout(() => window.dispatchEvent(new Event('storage')), 0)
  }

  if (dismissed) return null

  return (
    <div
      role="note"
      style={{
        position: 'relative',
        padding: '16px 42px 16px 18px',
        marginBottom: '16px',
        background: `linear-gradient(135deg, ${accent}12, ${accent}04)`,
        border: `1px solid ${accent}33`,
        borderRadius: '13px',
      }}
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss"
        style={{
          position: 'absolute', top: '10px', right: '10px',
          width: '24px', height: '24px', borderRadius: '6px',
          background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
          color: 'rgba(255,255,255,0.6)', cursor: 'var(--cursor-link)',
          display: 'grid', placeItems: 'center',
          fontSize: '0.78rem', fontFamily: 'Inter, sans-serif',
        }}
      >✕</button>

      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px',
        fontSize: '0.56rem', fontWeight: 700,
        textTransform: 'uppercase', letterSpacing: '1.8px',
        color: accent, marginBottom: '8px',
      }}>
        <span style={{
          width: '18px', height: '18px', borderRadius: '50%',
          background: `${accent}26`, border: `1px solid ${accent}55`,
          display: 'grid', placeItems: 'center', color: accent,
          fontSize: '0.74rem', fontWeight: 800, fontFamily: 'Syne, sans-serif',
        }}>?</span>
        How this works
      </div>

      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--white)', marginBottom: '8px' }}>
        {title}
      </div>

      <ul style={{
        margin: 0, padding: '0 0 0 18px',
        color: 'rgba(255,255,255,0.78)',
        fontSize: '0.8rem', lineHeight: 1.65,
      }}>
        {bullets.map((b, i) => <li key={i}>{b}</li>)}
      </ul>
    </div>
  )
}
