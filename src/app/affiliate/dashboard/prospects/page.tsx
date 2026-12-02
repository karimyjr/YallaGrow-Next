'use client'
// /affiliate/dashboard/prospects — the affiliate-side view of their
// own prospects (people who filled a contact/package form after
// clicking their referral link).
//
// This is READ-ONLY on the affiliate side. Karim moves them through
// stages from the admin panel; the affiliate sees the current state +
// any note Karim wrote.

import { useEffect, useState } from 'react'
import HowItWorks from '@/components/affiliate/HowItWorks'

interface Prospect {
  id: string
  source: 'contact' | 'package'
  name: string
  email: string
  intent: string
  monthly_value: number
  stage: string
  admin_notes: string | null
  created_at: string
  stage_updated_at: string | null
  message_preview: string | null
}

const STAGES = [
  { id: 'new',             label: 'New',             color: '#94a3b8', desc: 'They just filled the form. Karim hasn\'t reached out yet.' },
  { id: 'contacted',       label: 'Contacted',       color: '#10a1db', desc: 'Karim replied / reached out. Waiting for response.' },
  { id: 'meeting_booked',  label: 'Meeting booked',  color: '#8d5cff', desc: 'Call or meeting scheduled.' },
  { id: 'proposal_sent',   label: 'Proposal sent',   color: '#e879f9', desc: 'Karim sent them a package proposal. Awaiting decision.' },
  { id: 'signed',          label: 'Signed',          color: '#22c55e', desc: 'They bought! Your commission is logged in Referrals.' },
  { id: 'lost',            label: 'Lost',            color: '#ef4444', desc: 'Didn\'t convert. Archive, don\'t chase.' },
]

export default function AffiliateProspectsPage() {
  const [prospects, setProspects] = useState<Prospect[] | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/affiliate/prospects', { credentials: 'include' })
      .then(async r => r.ok ? r.json() : Promise.reject(await r.json().catch(() => ({}))))
      .then(d => { if (!cancelled) setProspects(d.prospects) })
      .catch(e => { if (!cancelled) setErr(e.error || 'Could not load.') })
    return () => { cancelled = true }
  }, [])

  const inFunnel = (prospects || []).filter(p => p.stage !== 'lost')
  const signed = (prospects || []).filter(p => p.stage === 'signed')

  return (
    <>
      <div style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '0.56rem', fontWeight: 700, color: 'var(--sky)', textTransform: 'uppercase', letterSpacing: '2.2px', marginBottom: '6px' }}>
          Your prospects
        </div>
        <h1 style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800,
          fontSize: 'clamp(1.5rem, 3.4vw, 2rem)', lineHeight: 1.1,
          letterSpacing: '-0.8px', margin: 0,
        }}>What&rsquo;s happening on your side</h1>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '6px 0 0', lineHeight: 1.5 }}>
          Every person who clicked your link and filled a form. Live status from Karim.
        </p>
      </div>

      <HowItWorks
        id="prospects-v1"
        title="How this page works"
        accent="#8d5cff"
        bullets={[
          'When someone clicks your /r/CODE link and fills a form on yallagrow.net, they show up here.',
          'Karim updates the stage as he works the deal — you see it live without having to ask.',
          'Once a prospect hits "Signed", your commission appears in the Referrals tab.',
          'This page is read-only. If you want to add a prospect yourself (someone you\'re pitching but hasn\'t filled a form), use the Leads tab instead.',
        ]}
      />

      {/* Stats */}
      {prospects && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '10px', marginBottom: '20px',
        }}>
          <StatTile label="Total prospects" value={String(prospects.length)} accent="#10a1db" />
          <StatTile label="In funnel" value={String(inFunnel.length)} accent="#8d5cff" />
          <StatTile label="Signed" value={String(signed.length)} accent="#22c55e" />
          <StatTile
            label="Potential MRR"
            value={`$${prospects.filter(p => p.stage !== 'lost').reduce((s, p) => s + p.monthly_value, 0)}`}
            accent="#f59e0b"
          />
        </div>
      )}

      {err ? (
        <div style={{
          padding: '20px 24px',
          background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.25)',
          borderRadius: '12px', color: '#ff8585', fontSize: '0.84rem',
        }}>{err}</div>
      ) : !prospects ? (
        <SkeletonState />
      ) : prospects.length === 0 ? (
        <EmptyState />
      ) : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {prospects.map(p => <ProspectCard key={`${p.source}-${p.id}`} prospect={p} />)}
        </div>
      )}
    </>
  )
}

function StatTile({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div style={{
      padding: '14px 16px',
      background: `linear-gradient(180deg, ${accent}12, ${accent}04)`,
      border: `1px solid ${accent}33`,
      borderRadius: '12px',
    }}>
      <div style={{ fontSize: '0.58rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: accent, marginBottom: '4px' }}>{label}</div>
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.8px', lineHeight: 1 }}>{value}</div>
    </div>
  )
}

function ProspectCard({ prospect: p }: { prospect: Prospect }) {
  const stage = STAGES.find(s => s.id === p.stage) || STAGES[0]
  return (
    <div style={{
      padding: '16px 18px',
      background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '14px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '14px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{
              fontSize: '0.56rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.4px',
              color: p.source === 'package' ? '#8d5cff' : '#94a3b8',
              padding: '3px 8px', borderRadius: '5px',
              background: p.source === 'package' ? 'rgba(141,92,255,0.14)' : 'rgba(148,163,184,0.1)',
              border: `1px solid ${p.source === 'package' ? 'rgba(141,92,255,0.3)' : 'rgba(148,163,184,0.2)'}`,
            }}>{p.source === 'package' ? 'Package' : 'Contact'}</span>
            <span style={{
              fontSize: '0.56rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.4px',
              color: stage.color,
              padding: '3px 8px', borderRadius: '5px',
              background: `${stage.color}18`,
              border: `1px solid ${stage.color}55`,
            }}>{stage.label}</span>
          </div>
          <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{p.name}</div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '2px' }}>{p.email} · {p.intent}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Submitted</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--white)', fontWeight: 500 }}>
            {new Date(p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })}
          </div>
        </div>
      </div>

      {/* Stage explainer — teaches what the current pill means */}
      <div style={{
        marginTop: '10px', padding: '9px 12px',
        background: `${stage.color}0a`, border: `1px solid ${stage.color}22`,
        borderRadius: '8px', fontSize: '0.74rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.5,
      }}>
        <strong style={{ color: stage.color, fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '1.3px', marginRight: '6px' }}>Status:</strong>
        {stage.desc}
      </div>

      {/* Karim's note, if any */}
      {p.admin_notes && (
        <div style={{
          marginTop: '8px', padding: '10px 12px',
          background: 'rgba(16,161,219,0.08)', border: '1px solid rgba(16,161,219,0.2)',
          borderRadius: '8px', fontSize: '0.78rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.55,
        }}>
          <strong style={{ color: 'var(--sky)', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '1.3px', display: 'block', marginBottom: '3px' }}>
            Note from Karim
          </strong>
          {p.admin_notes}
        </div>
      )}

      {p.message_preview && (
        <div style={{
          marginTop: '8px', padding: '10px 12px',
          background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: '8px', fontSize: '0.74rem', color: 'var(--text-muted)', lineHeight: 1.55, whiteSpace: 'pre-wrap',
        }}>
          <strong style={{ color: 'var(--text-dim)', fontSize: '0.56rem', textTransform: 'uppercase', letterSpacing: '1.3px', display: 'block', marginBottom: '3px' }}>
            Their message
          </strong>
          {p.message_preview}
        </div>
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div style={{
      padding: '36px 28px',
      background: 'linear-gradient(180deg, rgba(141,92,255,0.05), rgba(16,161,219,0.02))',
      border: '1px solid rgba(141,92,255,0.2)', borderRadius: '14px',
    }}>
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.15rem', fontWeight: 700, color: '#fff', marginBottom: '6px', letterSpacing: '-0.3px' }}>
        No prospects yet.
      </div>
      <div style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.6, maxWidth: '620px' }}>
        When someone clicks your <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '4px', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.74rem', color: 'var(--sky)' }}>/r/CODE</code> link
        and fills out a form on yallagrow.net (contact or package request), they&rsquo;ll show up here with Karim&rsquo;s live status.
      </div>
    </div>
  )
}

function SkeletonState() {
  return (
    <div style={{ display: 'grid', gap: '10px' }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          height: '110px', borderRadius: '14px',
          background: 'linear-gradient(90deg, rgba(255,255,255,0.03), rgba(255,255,255,0.06), rgba(255,255,255,0.03))',
          backgroundSize: '200% 100%',
          animation: `yg-sk 1.4s infinite`,
        }} />
      ))}
      <style>{`@keyframes yg-sk { 0% { background-position: 0% 0; } 100% { background-position: -200% 0; } }`}</style>
    </div>
  )
}
