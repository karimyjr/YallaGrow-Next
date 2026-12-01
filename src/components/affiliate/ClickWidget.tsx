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
      <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.74rem' }}>
        <div>
          <div style={{ fontSize: '0.56rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1.3px' }}>Last 7d</div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.05rem', fontWeight: 700, color: '#fff', marginTop: '2px' }}>
            {data?.total7d ?? 0}
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Use <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '4px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.74rem', color: 'var(--sky)' }}>/r/CODE</code> links — plain <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '4px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.74rem', color: 'var(--sky)' }}>?ref=</code> links aren&rsquo;t counted here.
          </div>
        </div>
      </div>
    </div>
  )
}
