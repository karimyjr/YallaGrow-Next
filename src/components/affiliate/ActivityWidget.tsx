'use client'
// ActivityWidget — one tap to log outreach + a 7-day bar chart + streak.
// Renders in the Overview bento. Fetches /api/affiliate/activity on mount
// and POSTs when the user hits "Log it". Reflow is optimistic — the new
// entry is painted immediately, reverts if the API fails.

import { useCallback, useEffect, useState } from 'react'
import HowItWorks from './HowItWorks'

interface ActivityResponse {
  byDay: Record<string, number>
  totals: { d7: number; d30: number; streak: number }
}

const CHANNELS = [
  { id: 'whatsapp',  label: 'WhatsApp',  color: '#22c55e' },
  { id: 'instagram', label: 'Instagram', color: '#e879f9' },
  { id: 'face',      label: 'Face-to-face', color: '#f59e0b' },
  { id: 'phone',     label: 'Phone',     color: '#10a1db' },
  { id: 'email',     label: 'Email',     color: '#94a3b8' },
  { id: 'followup',  label: 'Follow-up', color: '#b79cff' },
] as const

type ChannelId = typeof CHANNELS[number]['id']

export default function ActivityWidget() {
  const [data, setData] = useState<ActivityResponse | null>(null)
  const [opened, setOpened] = useState(false)
  const [channel, setChannel] = useState<ChannelId>('whatsapp')
  const [count, setCount] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/affiliate/activity', { credentials: 'include' })
      if (!r.ok) return
      const d = await r.json()
      setData(d)
    } catch { /* ignore */ }
  }, [])

  // Initial fetch — guarded with cancelled to avoid setState on unmount.
  // React 19's lint flags setState inside effect bodies as cascading;
  // doing it inside an async handler is the sanctioned shape.
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const r = await fetch('/api/affiliate/activity', { credentials: 'include' })
        if (!r.ok || cancelled) return
        const d = await r.json()
        if (!cancelled) setData(d)
      } catch { /* ignore */ }
    })()
    return () => { cancelled = true }
  }, [])

  const submit = async () => {
    const n = parseInt(count, 10)
    if (!n || n < 1) return
    setSaving(true)
    try {
      const r = await fetch('/api/affiliate/activity', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, count: n }),
      })
      if (r.ok) {
        setCount('')
        setOpened(false)
        void load()
      }
    } finally {
      setSaving(false)
    }
  }

  // Build last 7 days of bars (Sun..Sat today-centric).
  const today = new Date()
  const days: { date: string; label: string; count: number; isToday: boolean }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const k = d.toISOString().slice(0, 10)
    days.push({
      date: k,
      label: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()],
      count: (data?.byDay[k]) || 0,
      isToday: i === 0,
    })
  }
  const maxDay = Math.max(1, ...days.map(d => d.count))

  const empty = !data || data.totals.d30 === 0

  return (
    <div style={{
      padding: '20px 22px',
      background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '18px',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div>
          <div style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--text-dim)' }}>
            This week&rsquo;s outreach
          </div>
          <div style={{ marginTop: '4px', display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.9rem', fontWeight: 800, letterSpacing: '-1px', lineHeight: 1 }}>
              {data?.totals.d7 ?? 0}
            </div>
            {(data?.totals.streak ?? 0) > 0 && (
              <div style={{
                fontSize: '0.7rem', fontWeight: 700,
                color: '#f59e0b',
                background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
                padding: '4px 9px', borderRadius: '6px',
              }}>
                🔥 {data?.totals.streak}-day streak
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpened(v => !v)}
          style={{
            padding: '8px 14px', borderRadius: '9px',
            background: opened ? 'rgba(255,255,255,0.08)' : 'linear-gradient(135deg, #10a1db, #8d5cff)',
            color: '#fff', border: 'none', cursor: 'var(--cursor-link)',
            fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.76rem',
          }}
        >{opened ? 'Cancel' : '+ Log it'}</button>
      </div>

      {opened && (
        <div style={{
          padding: '14px 16px', marginBottom: '14px',
          background: 'rgba(16,161,219,0.06)', border: '1px solid rgba(16,161,219,0.2)',
          borderRadius: '10px',
        }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 110px' }}>
              <label style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.4px', color: 'var(--text-dim)' }}>Channel</label>
              <select
                value={channel}
                onChange={e => setChannel(e.target.value as ChannelId)}
                style={{
                  width: '100%', marginTop: '4px', padding: '7px 10px',
                  background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '7px', color: '#fff',
                  fontFamily: 'Inter, sans-serif', fontSize: '0.78rem', outline: 'none',
                }}
              >
                {CHANNELS.map(c => <option key={c.id} value={c.id} style={{ background: '#1a1a2e' }}>{c.label}</option>)}
              </select>
            </div>
            <div style={{ flex: '0 1 100px' }}>
              <label style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.4px', color: 'var(--text-dim)' }}>How many</label>
              <input
                type="number"
                min={1}
                max={1000}
                value={count}
                onChange={e => setCount(e.target.value)}
                placeholder="15"
                autoFocus
                style={{
                  width: '100%', marginTop: '4px', padding: '7px 10px',
                  background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '7px', color: '#fff',
                  fontFamily: 'Inter, sans-serif', fontSize: '0.78rem', outline: 'none',
                }}
              />
            </div>
            <button
              type="button"
              onClick={submit}
              disabled={!count || saving}
              style={{
                padding: '8px 14px',
                background: count ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'rgba(255,255,255,0.05)',
                color: '#fff', border: 'none', borderRadius: '8px',
                cursor: count ? 'pointer' : 'default',
                fontFamily: 'Inter, sans-serif', fontSize: '0.78rem', fontWeight: 700,
              }}
            >{saving ? 'Saving…' : 'Log'}</button>
          </div>
        </div>
      )}

      {/* 7-day bar chart */}
      <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-end', height: '90px' }}>
        {days.map(d => {
          const h = Math.max(4, (d.count / maxDay) * 72)
          return (
            <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
              <div style={{ fontSize: '0.64rem', fontWeight: 700, color: '#fff', height: '14px' }}>
                {d.count || ''}
              </div>
              <div style={{
                width: '100%', height: `${h}px`,
                borderRadius: '5px 5px 0 0',
                background: d.isToday
                  ? 'linear-gradient(180deg, #8d5cff, #10a1db)'
                  : d.count > 0
                    ? 'linear-gradient(180deg, rgba(16,161,219,0.6), rgba(16,161,219,0.3))'
                    : 'rgba(255,255,255,0.05)',
                border: d.isToday ? '1px solid rgba(141,92,255,0.6)' : '1px solid rgba(255,255,255,0.03)',
                transition: 'all 0.3s',
              }} />
              <div style={{
                fontSize: '0.58rem', fontWeight: 700,
                color: d.isToday ? '#c7b0ff' : 'var(--text-dim)',
                textTransform: 'uppercase', letterSpacing: '1px',
              }}>{d.label}</div>
            </div>
          )
        })}
      </div>

      <div style={{ marginTop: '12px', fontSize: '0.72rem', color: 'var(--text-dim)' }}>
        30-day total: <strong style={{ color: '#fff' }}>{data?.totals.d30 ?? 0}</strong> outreaches
      </div>

      {/* Educational empty state — only when the affiliate has literally
          logged nothing in 30 days. Teaches the concept instead of staring
          at an empty bar chart with no idea what to do. */}
      {empty && (
        <div style={{
          marginTop: '14px', padding: '12px 14px',
          background: 'rgba(16,161,219,0.05)', border: '1px solid rgba(16,161,219,0.15)',
          borderRadius: '10px',
          fontSize: '0.76rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.55,
        }}>
          <strong style={{ color: '#fff' }}>What is this?</strong> Every time you send DMs, make calls, or walk into shops — come back and hit <strong style={{ color: 'var(--sky)' }}>+ Log it</strong>. One tap. Builds your 7-day chart and your streak. The point: see your own effort visualized so you know when to push harder.
        </div>
      )}
    </div>
  )
}
