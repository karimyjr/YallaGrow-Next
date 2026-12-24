'use client'
// /affiliate/dashboard/leads — the real CRM.
// Fetches on mount from /api/affiliate/leads. All mutations call the
// matching POST/PATCH/DELETE endpoints and optimistically update state.
//
// What this page does:
//   - Stats row at top: total leads + follow-ups due today + stage counts
//   - "Add lead" button → opens an inline add form
//   - Table of leads with:
//       - Business name (edit inline)
//       - Channel chip (select)
//       - Stage pill (select — moves the lead through the pipeline)
//       - Notes (click to expand + edit)
//       - Follow-up date
//       - Delete button
//   - Filter by stage

import { useCallback, useEffect, useMemo, useState } from 'react'
import HowItWorks from '@/components/affiliate/HowItWorks'

const STAGES = [
  { id: 'cold',       label: 'Cold',       color: '#94a3b8' },
  { id: 'warmed',     label: 'Warmed',     color: '#f59e0b' },
  { id: 'contacted',  label: 'Contacted',  color: '#10a1db' },
  { id: 'replied',    label: 'Replied',    color: '#8d5cff' },
  { id: 'meeting',    label: 'Meeting',    color: '#e879f9' },
  { id: 'signed',     label: 'Signed',     color: '#22c55e' },
  { id: 'lost',       label: 'Lost',       color: '#ef4444' },
] as const

const CHANNELS = [
  { id: 'whatsapp',  label: 'WhatsApp',  color: '#22c55e' },
  { id: 'instagram', label: 'Instagram', color: '#e879f9' },
  { id: 'face',      label: 'Face-to-face', color: '#f59e0b' },
  { id: 'phone',     label: 'Phone',     color: '#10a1db' },
  { id: 'email',     label: 'Email',     color: '#94a3b8' },
  { id: 'other',     label: 'Other',     color: '#6b7280' },
] as const

type StageId = typeof STAGES[number]['id']
type ChannelId = typeof CHANNELS[number]['id']

interface Lead {
  id: string
  business_name: string
  instagram_handle: string | null
  phone: string | null
  email: string | null
  channel: ChannelId | null
  stage: StageId
  notes: string | null
  next_followup_at: string | null
  created_at: string
  updated_at: string
}

export default function AffiliateLeadsPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [filter, setFilter] = useState<StageId | 'all'>('all')

  // Initial fetch.
  useEffect(() => {
    let cancelled = false
    fetch('/api/affiliate/leads', { credentials: 'include' })
      .then(async r => r.ok ? r.json() : Promise.reject(await r.json()))
      .then(d => { if (!cancelled) setLeads(d.leads) })
      .catch(e => { if (!cancelled) setLoadError(e.error || 'Could not load leads.') })
    return () => { cancelled = true }
  }, [])

  const createLead = useCallback(async (payload: Partial<Lead>) => {
    const r = await fetch('/api/affiliate/leads', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Could not save.')
    const { lead } = await r.json()
    setLeads(prev => prev ? [lead, ...prev] : [lead])
  }, [])

  const patchLead = useCallback(async (id: string, patch: Partial<Lead>) => {
    // Optimistic — snap it, revert on 500.
    const prev = leads
    setLeads(prev => prev ? prev.map(l => l.id === id ? { ...l, ...patch } : l) : prev)
    const r = await fetch(`/api/affiliate/leads/${id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
    if (!r.ok) {
      setLeads(prev)
      alert('Could not save. Refresh and try again.')
    }
  }, [leads])

  const deleteLead = useCallback(async (id: string) => {
    if (!confirm('Delete this lead? Can\'t be undone.')) return
    const prev = leads
    setLeads(prev => prev ? prev.filter(l => l.id !== id) : prev)
    const r = await fetch(`/api/affiliate/leads/${id}`, { method: 'DELETE', credentials: 'include' })
    if (!r.ok) {
      setLeads(prev)
      alert('Could not delete.')
    }
  }, [leads])

  // Derived stats
  const stats = useMemo(() => {
    if (!leads) return null
    const today = new Date().toISOString().slice(0, 10)
    const followupsToday = leads.filter(l => l.next_followup_at && l.next_followup_at <= today && l.stage !== 'signed' && l.stage !== 'lost').length
    const byStage = STAGES.reduce<Record<string, number>>((acc, s) => { acc[s.id] = 0; return acc }, {})
    for (const l of leads) byStage[l.stage] = (byStage[l.stage] || 0) + 1
    return { total: leads.length, followupsToday, byStage }
  }, [leads])

  const filteredLeads = useMemo(() => {
    if (!leads) return []
    if (filter === 'all') return leads
    return leads.filter(l => l.stage === filter)
  }, [leads, filter])

  return (
    <>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <div>
          <div style={{ fontSize: '0.56rem', fontWeight: 700, color: 'var(--sky)', textTransform: 'uppercase', letterSpacing: '2.2px', marginBottom: '6px' }}>
            Your pipeline
          </div>
          <h1 style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: 'clamp(1.5rem, 3.4vw, 2rem)', lineHeight: 1.1,
            letterSpacing: '-0.8px', margin: 0,
          }}>Leads</h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '6px 0 0', lineHeight: 1.5 }}>
            Track every prospect. Move them through the pipeline. Nothing gets lost.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding(v => !v)}
          style={{
            padding: '10px 18px', borderRadius: '10px',
            background: adding ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #10a1db, #8d5cff)',
            color: '#fff', border: 'none', cursor: 'var(--cursor-link)',
            fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.84rem',
            boxShadow: adding ? 'none' : '0 10px 24px -10px rgba(16,161,219,0.5)',
          }}
        >{adding ? 'Cancel' : '+ Add lead'}</button>
      </div>

      {/* First-visit explainer. Three rules + what each stage means. */}
      <HowItWorks
        id="leads-v1"
        title="How to use the Leads tracker"
        accent="#10a1db"
        bullets={[
          'Add every business you pitch — cousin\'s cafe, salon you walked past, Instagram handle you DM\'d. Keep it ALL here so you don\'t forget any.',
          'Move each lead through stages as conversations happen. Click the colored pill to change it. Stages below.',
          'Set a follow-up date on anyone silent — the row turns amber when it\'s due. Zero follow-ups slip.',
          'Notes are for YOU — what the owner said, what to pitch next time. Click a row to open them.',
        ]}
      />

      {/* Stage legend — explains what each pill means */}
      <div style={{
        padding: '14px 16px', marginBottom: '20px',
        background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '12px',
      }}>
        <div style={{ fontSize: '0.56rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1.8px', marginBottom: '10px' }}>
          Pipeline stages — what each one means
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '8px' }}>
          {[
            { id: 'cold',      meaning: 'Lead just added. Haven\'t touched them yet.',           color: '#94a3b8' },
            { id: 'warmed',    meaning: 'Liked/commented on their content. Not DM\'d yet.',       color: '#f59e0b' },
            { id: 'contacted', meaning: 'Sent your first DM/message/call. No reply yet.',        color: '#10a1db' },
            { id: 'replied',   meaning: 'They answered. Conversation is live.',                   color: '#8d5cff' },
            { id: 'meeting',   meaning: 'Call or meeting booked. Close is near.',                 color: '#e879f9' },
            { id: 'signed',    meaning: 'They bought a package. Commission on the way.',          color: '#22c55e' },
            { id: 'lost',      meaning: 'Not interested or ghosted. Archive, don\'t delete.',    color: '#ef4444' },
          ].map(s => {
            const stageName = STAGES.find(x => x.id === s.id)?.label || s.id
            return (
              <div key={s.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.74rem', lineHeight: 1.45 }}>
                <span style={{
                  flex: 'none', fontSize: '0.56rem', fontWeight: 800,
                  padding: '3px 8px', borderRadius: '5px',
                  background: `${s.color}18`, color: s.color,
                  border: `1px solid ${s.color}55`,
                  textTransform: 'uppercase', letterSpacing: '1.2px',
                }}>{stageName}</span>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>{s.meaning}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Stats row — only once data loaded */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '10px',
          marginBottom: '20px',
        }}>
          <StatTile label="Total leads" value={String(stats.total)} accent="#10a1db" />
          <StatTile
            label="Follow-ups today"
            value={String(stats.followupsToday)}
            accent={stats.followupsToday > 0 ? '#f59e0b' : '#64748b'}
            pulse={stats.followupsToday > 0}
          />
          <StatTile label="In conversation" value={String((stats.byStage.contacted || 0) + (stats.byStage.replied || 0) + (stats.byStage.meeting || 0))} accent="#8d5cff" />
          <StatTile label="Signed" value={String(stats.byStage.signed || 0)} accent="#22c55e" />
        </div>
      )}

      {/* Add form (inline, not a modal — modals suck on mobile) */}
      {adding && (
        <AddLeadForm
          onCancel={() => setAdding(false)}
          onSave={async payload => {
            await createLead(payload)
            setAdding(false)
          }}
        />
      )}

      {/* Filter chips */}
      {leads && leads.length > 0 && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <FilterChip active={filter === 'all'} label={`All (${leads.length})`} onClick={() => setFilter('all')} />
          {STAGES.map(s => (
            <FilterChip
              key={s.id}
              active={filter === s.id}
              label={`${s.label} (${stats?.byStage[s.id] || 0})`}
              color={s.color}
              onClick={() => setFilter(s.id)}
            />
          ))}
        </div>
      )}

      {/* Table / empty state */}
      {loadError ? (
        <ErrorState message={loadError} />
      ) : !leads ? (
        <SkeletonState />
      ) : leads.length === 0 ? (
        <EmptyState />
      ) : filteredLeads.length === 0 ? (
        <div style={{
          padding: '40px 20px', textAlign: 'center',
          color: 'var(--text-dim)', fontSize: '0.86rem',
          border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px',
        }}>No leads in this stage.</div>
      ) : (
        <LeadsTable
          leads={filteredLeads}
          onPatch={patchLead}
          onDelete={deleteLead}
        />
      )}
    </>
  )
}

/* ─── Helpers ─── */

function StatTile({ label, value, accent, pulse }: { label: string; value: string; accent: string; pulse?: boolean }) {
  return (
    <div style={{
      padding: '14px 16px',
      background: `linear-gradient(180deg, ${accent}12, ${accent}04)`,
      border: `1px solid ${accent}33`,
      borderRadius: '12px',
      boxShadow: pulse ? `0 0 20px -5px ${accent}55` : 'none',
      animation: pulse ? 'yg-stat-pulse 2.4s ease-in-out infinite' : undefined,
    }}>
      <div style={{ fontSize: '0.58rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: accent, marginBottom: '4px' }}>{label}</div>
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.8px', lineHeight: 1 }}>{value}</div>
      <style>{`@keyframes yg-stat-pulse { 50% { box-shadow: 0 0 28px -3px ${accent}99; } }`}</style>
    </div>
  )
}

function FilterChip({ active, label, color, onClick }: { active: boolean; label: string; color?: string; onClick: () => void }) {
  const c = color || '#10a1db'
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: '6px 11px', borderRadius: '8px',
        background: active ? `linear-gradient(180deg, ${c}26, ${c}10)` : 'rgba(255,255,255,0.03)',
        border: `1px solid ${active ? `${c}66` : 'rgba(255,255,255,0.08)'}`,
        color: active ? '#fff' : 'rgba(255,255,255,0.7)',
        fontSize: '0.72rem', fontWeight: 600,
        cursor: 'var(--cursor-link)', fontFamily: 'Inter, sans-serif',
      }}
    >{label}</button>
  )
}

function AddLeadForm({ onSave, onCancel }: { onSave: (p: Partial<Lead>) => Promise<void>; onCancel: () => void }) {
  const [businessName, setBusinessName] = useState('')
  const [handle, setHandle] = useState('')
  const [phone, setPhone] = useState('')
  const [channel, setChannel] = useState<ChannelId>('whatsapp')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    if (!businessName.trim()) return
    setSaving(true)
    try {
      await onSave({
        business_name: businessName.trim(),
        instagram_handle: handle.trim() || undefined,
        phone: phone.trim() || undefined,
        channel,
        notes: notes.trim() || undefined,
      })
    } catch (e) {
      alert((e as Error).message || 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{
      padding: '18px 20px', marginBottom: '20px',
      background: 'linear-gradient(135deg, rgba(16,161,219,0.08), rgba(141,92,255,0.04))',
      border: '1px solid rgba(16,161,219,0.25)',
      borderRadius: '14px',
    }}>
      <div style={{ fontSize: '0.58rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--sky)', marginBottom: '4px' }}>New lead</div>
      <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.65)', marginBottom: '12px', lineHeight: 1.5 }}>
        Only the business name is required. Channel = how you&rsquo;re reaching out (WhatsApp, IG, in person…). Everything else is optional — add what you have, update later.
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
        <FieldInput label="Business name *" value={businessName} onChange={setBusinessName} placeholder="e.g. Café Kahwa Beirut" autoFocus />
        <FieldInput label="Instagram handle" value={handle} onChange={setHandle} placeholder="cafekahwa" />
        <FieldInput label="Phone / WhatsApp" value={phone} onChange={setPhone} placeholder="+961 70 123 456" />
        <FieldSelect label="Channel" value={channel} onChange={v => setChannel(v as ChannelId)} options={CHANNELS.map(c => ({ value: c.id, label: c.label }))} />
      </div>
      <div style={{ marginTop: '10px' }}>
        <label style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.3px', color: 'var(--text-dim)' }}>Notes</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="What did you notice? Any warm-up you did? First impression?"
          rows={2}
          style={{
            width: '100%', marginTop: '4px', padding: '9px 12px',
            background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '8px', color: '#fff',
            fontFamily: 'Inter, sans-serif', fontSize: '0.84rem',
            resize: 'vertical', outline: 'none',
          }}
        />
      </div>
      <div style={{ marginTop: '12px', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={onCancel}
          style={{
            padding: '8px 14px', background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px',
            color: 'rgba(255,255,255,0.7)', cursor: 'var(--cursor-link)', fontFamily: 'Inter, sans-serif', fontSize: '0.78rem',
          }}
        >Cancel</button>
        <button
          type="button"
          onClick={save}
          disabled={!businessName.trim() || saving}
          style={{
            padding: '8px 14px',
            background: businessName.trim() ? 'linear-gradient(135deg, #10a1db, #8d5cff)' : 'rgba(255,255,255,0.05)',
            color: '#fff',
            border: 'none', borderRadius: '8px',
            cursor: businessName.trim() ? 'pointer' : 'default',
            fontFamily: 'Inter, sans-serif', fontSize: '0.78rem', fontWeight: 700,
          }}
        >{saving ? 'Saving…' : 'Save lead'}</button>
      </div>
    </div>
  )
}

function FieldInput({ label, value, onChange, placeholder, autoFocus }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; autoFocus?: boolean }) {
  return (
    <div>
      <label style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.3px', color: 'var(--text-dim)' }}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        style={{
          width: '100%', marginTop: '4px', padding: '9px 12px',
          background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '8px', color: '#fff',
          fontFamily: 'Inter, sans-serif', fontSize: '0.84rem', outline: 'none',
        }}
      />
    </div>
  )
}

function FieldSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div>
      <label style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.3px', color: 'var(--text-dim)' }}>{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: '100%', marginTop: '4px', padding: '9px 12px',
          background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '8px', color: '#fff',
          fontFamily: 'Inter, sans-serif', fontSize: '0.84rem', outline: 'none',
        }}
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

function LeadsTable({ leads, onPatch, onDelete }: { leads: Lead[]; onPatch: (id: string, p: Partial<Lead>) => Promise<void>; onDelete: (id: string) => Promise<void> }) {
  return (
    <div style={{
      background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '14px',
      overflow: 'hidden',
    }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Business', 'Channel', 'Stage', 'Follow-up', 'Last touch', ''].map(h => (
                <th key={h} style={{
                  padding: '12px 14px', fontSize: '0.56rem', fontWeight: 700,
                  letterSpacing: '1.6px', textTransform: 'uppercase',
                  color: 'var(--text-dim)', textAlign: 'left',
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                  whiteSpace: 'nowrap',
                  background: 'rgba(0,0,0,0.2)',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {leads.map((lead, i) => (
              <LeadRow
                key={lead.id}
                lead={lead}
                isLast={i === leads.length - 1}
                onPatch={onPatch}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function LeadRow({ lead, isLast, onPatch, onDelete }: { lead: Lead; isLast: boolean; onPatch: (id: string, p: Partial<Lead>) => Promise<void>; onDelete: (id: string) => Promise<void> }) {
  const [expanded, setExpanded] = useState(false)
  const [notesDraft, setNotesDraft] = useState(lead.notes || '')
  const [followupDraft, setFollowupDraft] = useState(lead.next_followup_at || '')

  const stage = STAGES.find(s => s.id === lead.stage)
  const channel = CHANNELS.find(c => c.id === lead.channel)

  const today = new Date().toISOString().slice(0, 10)
  const followupDue = lead.next_followup_at && lead.next_followup_at <= today && lead.stage !== 'signed' && lead.stage !== 'lost'

  return (
    <>
      <tr style={{
        borderBottom: isLast && !expanded ? 'none' : '1px solid rgba(255,255,255,0.04)',
        background: followupDue ? 'rgba(245,158,11,0.04)' : 'transparent',
      }}>
        <td style={{ padding: '12px 14px' }}>
          <button
            type="button"
            onClick={() => setExpanded(v => !v)}
            style={{
              display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left',
              background: 'transparent', border: 0, cursor: 'var(--cursor-link)', color: 'inherit',
              padding: 0, fontFamily: 'Inter, sans-serif',
            }}
          >
            <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#fff' }}>{lead.business_name}</div>
            {lead.instagram_handle && (
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>@{lead.instagram_handle}</div>
            )}
          </button>
        </td>
        <td style={{ padding: '12px 14px' }}>
          <select
            value={lead.channel || ''}
            onChange={e => onPatch(lead.id, { channel: (e.target.value as ChannelId) || undefined })}
            style={{
              fontSize: '0.72rem', fontWeight: 600,
              padding: '4px 8px', borderRadius: '6px',
              background: channel ? `${channel.color}18` : 'rgba(255,255,255,0.05)',
              color: channel ? channel.color : 'rgba(255,255,255,0.6)',
              border: `1px solid ${channel ? `${channel.color}44` : 'rgba(255,255,255,0.1)'}`,
              cursor: 'var(--cursor-link)', outline: 'none',
              fontFamily: 'Inter, sans-serif',
              appearance: 'none',
            }}
          >
            <option value="" style={{ background: '#1a1a2e' }}>—</option>
            {CHANNELS.map(c => <option key={c.id} value={c.id} style={{ background: '#1a1a2e' }}>{c.label}</option>)}
          </select>
        </td>
        <td style={{ padding: '12px 14px' }}>
          <select
            value={lead.stage}
            onChange={e => onPatch(lead.id, { stage: e.target.value as StageId })}
            style={{
              fontSize: '0.68rem', fontWeight: 800,
              padding: '4px 10px', borderRadius: '5px',
              background: stage ? `${stage.color}18` : 'rgba(255,255,255,0.05)',
              color: stage ? stage.color : 'rgba(255,255,255,0.6)',
              border: `1px solid ${stage ? `${stage.color}66` : 'rgba(255,255,255,0.1)'}`,
              cursor: 'var(--cursor-link)', outline: 'none', textTransform: 'uppercase',
              letterSpacing: '1.2px', fontFamily: 'Inter, sans-serif',
              appearance: 'none',
            }}
          >
            {STAGES.map(s => <option key={s.id} value={s.id} style={{ background: '#1a1a2e' }}>{s.label}</option>)}
          </select>
        </td>
        <td style={{ padding: '12px 14px', fontSize: '0.78rem', color: followupDue ? '#f59e0b' : 'var(--text-muted)', fontWeight: followupDue ? 700 : 400 }}>
          {lead.next_followup_at || '—'}
        </td>
        <td style={{ padding: '12px 14px', fontSize: '0.74rem', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
          {relTime(lead.updated_at)}
        </td>
        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
          <button
            type="button"
            onClick={() => onDelete(lead.id)}
            style={{
              fontSize: '0.68rem', fontWeight: 600,
              padding: '5px 9px', borderRadius: '6px',
              background: 'rgba(239,68,68,0.08)', color: '#ff8585',
              border: '1px solid rgba(239,68,68,0.2)', cursor: 'var(--cursor-link)',
              fontFamily: 'Inter, sans-serif',
            }}
          >Delete</button>
        </td>
      </tr>
      {expanded && (
        <tr style={{ borderBottom: isLast ? 'none' : '1px solid rgba(255,255,255,0.04)', background: 'rgba(0,0,0,0.15)' }}>
          <td colSpan={6} style={{ padding: '16px 18px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.3px', color: 'var(--text-dim)' }}>Notes</label>
                <textarea
                  value={notesDraft}
                  onChange={e => setNotesDraft(e.target.value)}
                  onBlur={() => { if (notesDraft !== (lead.notes || '')) onPatch(lead.id, { notes: notesDraft }) }}
                  rows={3}
                  placeholder="What did they say? What next?"
                  style={{
                    width: '100%', marginTop: '4px', padding: '9px 12px',
                    background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', color: '#fff',
                    fontFamily: 'Inter, sans-serif', fontSize: '0.82rem',
                    resize: 'vertical', outline: 'none',
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.3px', color: 'var(--text-dim)' }}>Next follow-up</label>
                <input
                  type="date"
                  value={followupDraft}
                  onChange={e => { setFollowupDraft(e.target.value); onPatch(lead.id, { next_followup_at: e.target.value || null }) }}
                  style={{
                    width: '100%', marginTop: '4px', padding: '8px 10px',
                    background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', color: '#fff',
                    fontFamily: 'Inter, sans-serif', fontSize: '0.82rem', outline: 'none',
                  }}
                />
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function EmptyState() {
  return (
    <div style={{
      padding: '36px 28px',
      background: 'linear-gradient(180deg, rgba(16,161,219,0.05), rgba(141,92,255,0.02))',
      border: '1px solid rgba(16,161,219,0.2)', borderRadius: '14px',
    }}>
      <div style={{
        fontFamily: 'Syne, sans-serif', fontSize: '1.15rem', fontWeight: 700, color: '#fff',
        marginBottom: '6px', letterSpacing: '-0.3px',
      }}>
        Start your pipeline.
      </div>
      <div style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.6, marginBottom: '18px', maxWidth: '620px' }}>
        No leads logged yet. Easiest way in: add 3 businesses you know personally. Even if they&rsquo;re long shots, it gets you used to the tool before you go cold.
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
        {[
          { n: 1, label: 'Someone from your uni', ex: 'who runs a side hustle, a page, a shop' },
          { n: 2, label: 'A cousin\'s business', ex: 'the family cafe, a parent\'s clinic, anything' },
          { n: 3, label: 'A shop on your street', ex: 'the bakery you walk past every morning' },
        ].map(s => (
          <div key={s.n} style={{
            padding: '12px 14px',
            background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '10px', display: 'flex', gap: '10px', alignItems: 'flex-start',
          }}>
            <span style={{
              flex: 'none',
              width: '26px', height: '26px', borderRadius: '8px',
              background: 'linear-gradient(135deg, rgba(16,161,219,0.3), rgba(141,92,255,0.2))',
              border: '1px solid rgba(16,161,219,0.4)',
              display: 'grid', placeItems: 'center',
              fontFamily: 'Syne, sans-serif', fontSize: '0.78rem', fontWeight: 800, color: '#fff',
            }}>{s.n}</span>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#fff' }}>{s.label}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px', lineHeight: 1.4 }}>{s.ex}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: '14px', fontSize: '0.74rem', color: 'var(--text-dim)' }}>
        Hit <strong style={{ color: 'var(--sky)' }}>+ Add lead</strong> above to start.
      </div>
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <div style={{
      padding: '20px 24px',
      background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.25)',
      borderRadius: '12px', color: '#ff8585', fontSize: '0.84rem',
    }}>{message}</div>
  )
}

function SkeletonState() {
  return (
    <div style={{ display: 'grid', gap: '8px' }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          height: '50px', borderRadius: '10px',
          background: 'linear-gradient(90deg, rgba(255,255,255,0.03), rgba(255,255,255,0.06), rgba(255,255,255,0.03))',
          backgroundSize: '200% 100%',
          animation: `yg-skeleton 1.4s infinite`,
        }} />
      ))}
      <style>{`@keyframes yg-skeleton { 0% { background-position: 0% 0; } 100% { background-position: -200% 0; } }`}</style>
    </div>
  )
}

/** "3h ago" / "2d ago" / "Dec 2". */
function relTime(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
