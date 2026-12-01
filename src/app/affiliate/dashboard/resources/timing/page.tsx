'use client'
// /resources/timing — when to send + volume caps per channel.

import { ResourceShell, SourcesFooter } from '../_shared'

export default function TimingPage() {
  return (
    <ResourceShell
      eyebrow="Playbook · 4 of 8"
      title="When to send"
      subtitle="Beirut time. Industry data + Lebanese market norms."
    >
      <div style={{
        padding: '20px 22px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '14px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '22px',
      }}>
        <div>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#22c55e', marginBottom: '10px' }}>Best</div>
          <ul style={{ margin: 0, padding: '0 0 0 18px', color: 'var(--white)', fontSize: '0.86rem', lineHeight: 1.8 }}>
            <li>Tuesday, Wednesday, Thursday</li>
            <li>9:30–11 AM Beirut (morning coffee check)</li>
            <li>2:30–4 PM Beirut (post-lunch, before call-off)</li>
          </ul>
        </div>
        <div>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#f59e0b', marginBottom: '10px' }}>Avoid</div>
          <ul style={{ margin: 0, padding: '0 0 0 18px', color: 'var(--white)', fontSize: '0.86rem', lineHeight: 1.8 }}>
            <li>Friday 12–2 PM (jumu&apos;ah + lunch)</li>
            <li>Friday afternoon generally (weekend energy)</li>
            <li>1–2:30 PM any day (lunch)</li>
            <li>After 7 PM (family time — feels intrusive)</li>
            <li>Sunday (Christian/mixed owners rest)</li>
          </ul>
        </div>
        <div>
          <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--sky)', marginBottom: '10px' }}>Volume caps</div>
          <ul style={{ margin: 0, padding: '0 0 0 18px', color: 'var(--white)', fontSize: '0.86rem', lineHeight: 1.8 }}>
            <li>WhatsApp: <strong>50/day</strong> from one number</li>
            <li>Instagram DM: <strong>30–60/day</strong></li>
            <li>Phone cold calls: <strong>20–30/day</strong></li>
            <li>Face-to-face: <strong>8–15 shops/day</strong></li>
          </ul>
        </div>
      </div>

      <div style={{
        marginTop: '20px',
        padding: '18px 20px',
        background: 'linear-gradient(135deg, rgba(141,92,255,0.1), rgba(16,161,219,0.04))',
        border: '1px solid rgba(141,92,255,0.25)',
        borderRadius: '14px',
      }}>
        <div style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: '#b79cff', marginBottom: '8px' }}>Follow-up cadence</div>
        <div style={{ fontSize: '0.84rem', color: 'var(--white)', lineHeight: 1.6 }}>
          Day 0 send. Day 3 ONE follow-up. Stop. More than 2 total messages = block/ignore risk. First follow-up adds +22% to cumulative replies; second adds +12%; third adds under 8% and burns goodwill.
        </div>
      </div>

      <SourcesFooter />
    </ResourceShell>
  )
}
