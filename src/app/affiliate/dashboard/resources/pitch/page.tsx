'use client'
// /resources/pitch — the YallaGrow pitch cheat-sheet.

import { useAffiliate } from '@/components/affiliate/AffiliateContext'
import { ResourceShell, PITCH_POINTS } from '../_shared'

export default function PitchPage() {
  const { affiliate } = useAffiliate()

  return (
    <ResourceShell
      eyebrow="Playbook · 7 of 8"
      title="Pitch cheat-sheet"
      subtitle="Rules of thumb when a prospect asks you what YallaGrow is. Know these cold — they're the answers you give in one sentence."
    >
      <div style={{
        padding: '4px 0',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '14px',
        overflow: 'hidden',
      }}>
        {PITCH_POINTS.map((p, i) => (
          <div key={p.label} style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(140px, 180px) 1fr',
            gap: '18px',
            padding: '14px 18px',
            borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.05)',
            alignItems: 'start',
          }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--sky)' }}>{p.label}</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--white)', lineHeight: 1.6 }}>{p.text(affiliate.ref_code)}</div>
          </div>
        ))}
      </div>
    </ResourceShell>
  )
}
