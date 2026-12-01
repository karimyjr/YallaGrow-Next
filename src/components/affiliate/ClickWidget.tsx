'use client'
// ClickWidget — real link-performance funnel instead of hardcoded 0s.
// Fetches /api/affiliate/clicks on mount. Displays total + unique + 7d.

import { useEffect, useState } from 'react'

interface ClicksResponse {
  total30d: number
  unique30d: number
  total7d: number
}

export default function ClickWidget() {
  const [data, setData] = useState<ClicksResponse | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/affiliate/clicks', { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (!cancelled && d) setData(d) })
      .catch(() => { /* ignore */ })
    return () => { cancelled = true }
  }, [])

  return (
    <div style={{
      padding: '20px 22px',
      background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '18px',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
    }}>
      <div style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--text-dim)', marginBottom: '14px' }}>
        Link clicks (30d)
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px', flexWrap: 'wrap' }}>
        <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-1.2px', lineHeight: 1 }}>
          {data?.total30d ?? 0}
        </div>
        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          {data?.unique30d ?? 0} unique visitors
        </div>
      </div>
      <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '0.74rem' }}>
        <div>
          <div style={{ fontSize: '0.56rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1.3px' }}>Last 7d</div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.05rem', fontWeight: 700, color: '#fff', marginTop: '2px' }}>
            {data?.total7d ?? 0}
          </div>
        </div>
      </div>

      {/* Explainer — the /r/CODE vs ?ref= thing is NOT obvious. Dismissible. */}
      <div style={{
        marginTop: '14px', padding: '12px 14px',
        background: 'rgba(16,161,219,0.05)', border: '1px solid rgba(16,161,219,0.15)',
        borderRadius: '10px',
        fontSize: '0.76rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6,
      }}>
        <strong style={{ color: '#fff' }}>What counts as a click?</strong> Anytime someone opens your{' '}
        <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '4px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.74rem', color: 'var(--sky)' }}>yallagrow.net/r/CODE</code>{' '}
        link. The <strong style={{ color: 'var(--sky)' }}>Copy link</strong> button always gives you the <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '4px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.74rem', color: 'var(--sky)' }}>/r/</code> format — use that everywhere (DMs, posts, QR codes). The old{' '}
        <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '4px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.74rem', color: 'var(--sky)' }}>?ref=</code> format still credits you for a sale but won&rsquo;t show up here.
      </div>
    </div>
  )
}
