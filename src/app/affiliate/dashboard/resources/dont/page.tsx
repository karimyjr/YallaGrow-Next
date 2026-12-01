'use client'
// /resources/dont — the 11 mistakes that drop reply rate under 1%.

import { ResourceShell, DONTS } from '../_shared'

export default function DontPage() {
  return (
    <ResourceShell
      eyebrow="Playbook · 6 of 8"
      title="What NOT to do"
      subtitle="Each of these drops your reply rate below 1% and burns your number. If you catch yourself typing any of them, stop and redo."
    >
      <div style={{
        padding: '20px 22px',
        background: 'linear-gradient(135deg, rgba(239,68,68,0.08), rgba(239,68,68,0.02))',
        border: '1px solid rgba(239,68,68,0.25)',
        borderRadius: '14px',
      }}>
        <ul style={{ margin: 0, padding: '0 0 0 22px', color: 'var(--white)', fontSize: '0.88rem', lineHeight: 1.9 }}>
          {DONTS.map((d, i) => <li key={i}>{d}</li>)}
        </ul>
      </div>
    </ResourceShell>
  )
}
