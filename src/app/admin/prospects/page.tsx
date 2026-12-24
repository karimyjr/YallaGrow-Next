'use client'
// /admin/prospects — Karim's panel for prospects that came through an
// affiliate link. Table with inline stage dropdowns + per-row notes
// expansion. Each change hits PATCH /api/admin/prospects/[id] with the
// source (contact|package) so the right table is updated.

import { useCallback, useEffect, useMemo, useState } from 'react'

interface Prospect {
  id: string
  source: 'contact' | 'package'
  name: string
  email: string
  contact_info: string | null
  intent: string
  monthly_value: number
  ref_code: string | null
  affiliate_name: string | null
  stage: string
  admin_notes: string | null
  created_at: string
  stage_updated_at: string | null
  message_preview: string | null
}

const STAGES = [
  { id: 'new',            label: 'New',            color: '#94a3b8' },
  { id: 'contacted',      label: 'Contacted',      color: '#10a1db' },
  { id: 'meeting_booked', label: 'Meeting booked', color: '#8d5cff' },
  { id: 'proposal_sent',  label: 'Proposal sent',  color: '#e879f9' },
  { id: 'signed',         label: 'Signed',         color: '#22c55e' },
  { id: 'lost',           label: 'Lost',           color: '#ef4444' },
] as const

type StageId = typeof STAGES[number]['id']

export default function AdminProspectsPage() {
  const [prospects, setProspects] = useState<Prospect[] | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [filter, setFilter] = useState<StageId | 'all' | 'active'>('active')
  const [affiliateFilter, setAffiliateFilter] = useState<string>('all')

  const load = useCallback(async () => {
    try {
      // cache-bust so the list stays fresh after PATCH mutations.
      const r = await fetch(`/api/admin/prospects?_t=${Date.now()}`, { credentials: 'include', cache: 'no-store' })
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Load failed')
      const d = await r.json()
      setProspects(d.prospects)
    } catch (e) {
      setErr((e as Error).message)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  const patch = useCallback(async (p: Prospect, change: Partial<Prospect>) => {
    const prev = prospects
    setProspects(cur => cur ? cur.map(x => x.id === p.id && x.source === p.source ? { ...x, ...change } : x) : cur)
    const r = await fetch(`/api/admin/prospects/${p.id}`, {
      cache: 'no-store',
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: p.source, ...change }),
    })
    if (!r.ok) {
      setProspects(prev)
      alert('Could not save. Try again.')
    }
  }, [prospects])

  const affiliateOptions = useMemo(() => {
    if (!prospects) return []
    const m = new Set<string>()
    for (const p of prospects) if (p.ref_code) m.add(p.ref_code)
    return Array.from(m).sort()
  }, [prospects])

  const filtered = useMemo(() => {
    if (!prospects) return []
    return prospects.filter(p => {
      if (affiliateFilter !== 'all' && p.ref_code !== affiliateFilter) return false
      if (filter === 'all') return true
      if (filter === 'active') return p.stage !== 'lost' && p.stage !== 'signed'
      return p.stage === filter
    })
  }, [prospects, filter, affiliateFilter])

  const stats = useMemo(() => {
    if (!prospects) return null
    const byStage: Record<string, number> = {}
    for (const s of STAGES) byStage[s.id] = 0
    for (const p of prospects) byStage[p.stage] = (byStage[p.stage] || 0) + 1
    const potentialMRR = prospects.filter(p => p.stage !== 'lost').reduce((s, p) => s + p.monthly_value, 0)
    return { total: prospects.length, byStage, potentialMRR }
  }, [prospects])

  return (
    <div style={{ padding: '28px 32px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '0.56rem', fontWeight: 700, color: 'var(--sky)', textTransform: 'uppercase', letterSpacing: '2.2px', marginBottom: '6px' }}>
          Admin · Prospect pipeline
        </div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.9rem', lineHeight: 1.1, letterSpacing: '-0.8px', margin: 0 }}>
          Affiliate prospects
        </h1>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '6px 0 0', lineHeight: 1.5 }}>
          Every contact / package submission that came through an affiliate link. Update the stage as you work each deal — the affiliate sees your changes live.
        </p>
      </div>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px', marginBottom: '20px' }}>
          <Tile label="Total" value={String(stats.total)} color="#10a1db" />
          <Tile label="Active" value={String((stats.byStage.new || 0) + (stats.byStage.contacted || 0) + (stats.byStage.meeting_booked || 0) + (stats.byStage.proposal_sent || 0))} color="#8d5cff" />
          <Tile label="Signed" value={String(stats.byStage.signed || 0)} color="#22c55e" />
          <Tile label="Potential MRR" value={`$${stats.potentialMRR}`} color="#f59e0b" />
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <Chip active={filter === 'active'} label="Active" onClick={() => setFilter('active')} />
          <Chip active={filter === 'all'} label={`All (${prospects?.length || 0})`} onClick={() => setFilter('all')} />
          {STAGES.map(s => (
            <Chip
              key={s.id}
              active={filter === s.id}
              label={`${s.label} (${stats?.byStage[s.id] || 0})`}
              color={s.color}
              onClick={() => setFilter(s.id)}
            />
          ))}
        </div>
        {affiliateOptions.length > 0 && (
          <select
            value={affiliateFilter}
            onChange={e => setAffiliateFilter(e.target.value)}
            style={{
              padding: '6px 10px', fontSize: '0.74rem', fontFamily: 'JetBrains Mono, monospace',
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px', color: '#fff', outline: 'none',
            }}
          >
            <option value="all">All affiliates</option>
            {affiliateOptions.map(c => <option key={c} value={c} style={{ background: '#1a1a2e' }}>{c}</option>)}
          </select>
        )}
      </div>

      {err ? (
        <div style={{ padding: '20px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '12px', color: '#ff8585', fontSize: '0.84rem' }}>{err}</div>
      ) : !prospects ? (
        <div style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '40px', fontSize: '0.86rem' }}>Loading prospects…</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.86rem', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px' }}>
          No prospects matching this filter.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {filtered.map(p => <AdminProspectRow key={`${p.source}-${p.id}`} prospect={p} onPatch={patch} />)}
        </div>
      )}
    </div>
  )
}

function Tile({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ padding: '14px 16px', background: `linear-gradient(180deg, ${color}12, ${color}04)`, border: `1px solid ${color}33`, borderRadius: '12px' }}>
      <div style={{ fontSize: '0.58rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color, marginBottom: '4px' }}>{label}</div>
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.4rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.6px', lineHeight: 1 }}>{value}</div>
    </div>
  )
}

function Chip({ active, label, color, onClick }: { active: boolean; label: string; color?: string; onClick: () => void }) {
  const c = color || '#10a1db'
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: '5px 10px', borderRadius: '8px',
        background: active ? `${c}2a` : 'rgba(255,255,255,0.03)',
        border: `1px solid ${active ? `${c}66` : 'rgba(255,255,255,0.08)'}`,
        color: active ? '#fff' : 'rgba(255,255,255,0.7)',
        fontSize: '0.7rem', fontWeight: 600, cursor: 'var(--cursor-link)', fontFamily: 'Inter, sans-serif',
      }}
    >{label}</button>
  )
}

function AdminProspectRow({ prospect: p, onPatch }: { prospect: Prospect; onPatch: (p: Prospect, c: Partial<Prospect>) => Promise<void> }) {
  const [expanded, setExpanded] = useState(false)
  const [notes, setNotes] = useState(p.admin_notes || '')
  const stage = STAGES.find(s => s.id === p.stage) || STAGES[0]

  return (
    <div style={{
      padding: '14px 18px',
      background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '12px',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
            <span style={{
              fontSize: '0.54rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.4px',
              padding: '3px 7px', borderRadius: '5px',
              color: p.source === 'package' ? '#8d5cff' : '#94a3b8',
              background: p.source === 'package' ? 'rgba(141,92,255,0.14)' : 'rgba(148,163,184,0.1)',
              border: `1px solid ${p.source === 'package' ? 'rgba(141,92,255,0.3)' : 'rgba(148,163,184,0.2)'}`,
            }}>{p.source === 'package' ? 'PKG' : 'MSG'}</span>
            {p.ref_code && (
              <span style={{
                fontSize: '0.56rem', fontWeight: 700, padding: '3px 7px', borderRadius: '5px',
                color: '#f59e0b', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)',
                fontFamily: 'JetBrains Mono, monospace',
              }}>{p.ref_code}</span>
            )}
            {p.affiliate_name && (
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                via {p.affiliate_name}
              </span>
            )}
          </div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.98rem', color: '#fff' }}>{p.name}</div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '2px' }}>
            {p.email} {p.contact_info ? ` · ${p.contact_info}` : ''} · {p.intent}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            value={p.stage}
            onChange={e => onPatch(p, { stage: e.target.value as StageId })}
            style={{
              fontSize: '0.66rem', fontWeight: 800, padding: '5px 10px', borderRadius: '5px',
              background: `${stage.color}18`, color: stage.color, border: `1px solid ${stage.color}66`,
              textTransform: 'uppercase', letterSpacing: '1.2px', cursor: 'var(--cursor-link)', outline: 'none',
              fontFamily: 'Inter, sans-serif', appearance: 'none',
            }}
          >
            {STAGES.map(s => <option key={s.id} value={s.id} style={{ background: '#1a1a2e' }}>{s.label}</option>)}
          </select>
          <button
            type="button"
            onClick={() => setExpanded(v => !v)}
            style={{
              fontSize: '0.68rem', padding: '5px 10px', borderRadius: '6px',
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.75)', cursor: 'var(--cursor-link)', fontFamily: 'Inter, sans-serif',
            }}
          >{expanded ? 'Close' : 'Notes'}</button>
        </div>
      </div>
      {expanded && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          {p.message_preview && (
            <div style={{
              padding: '10px 12px', marginBottom: '10px',
              background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px',
              fontSize: '0.74rem', color: 'var(--text-muted)', lineHeight: 1.55, whiteSpace: 'pre-wrap',
            }}>
              <strong style={{ color: 'var(--text-dim)', fontSize: '0.56rem', textTransform: 'uppercase', letterSpacing: '1.3px', display: 'block', marginBottom: '4px' }}>Their message</strong>
              {p.message_preview}
            </div>
          )}
          <div>
            <label style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.3px', color: 'var(--text-dim)' }}>
              Your notes (affiliate CAN see this)
            </label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              onBlur={() => { if (notes !== (p.admin_notes || '')) onPatch(p, { admin_notes: notes }) }}
              placeholder="Share status updates the affiliate should see. e.g. 'Called Tuesday, meeting booked for Thursday.'"
              rows={2}
              style={{
                width: '100%', marginTop: '4px', padding: '9px 12px',
                background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px', color: '#fff',
                fontFamily: 'Inter, sans-serif', fontSize: '0.82rem', resize: 'vertical', outline: 'none',
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
