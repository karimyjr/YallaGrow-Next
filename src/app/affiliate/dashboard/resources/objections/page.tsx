'use client'
// /resources/objections — the 7 Lebanese objections + how to answer.

import { ResourceShell, ObjectionCard, OBJECTIONS } from '../_shared'

export default function ObjectionsPage() {
  return (
    <ResourceShell
      eyebrow="Playbook · 5 of 8"
      title="Handling the real objections"
      subtitle="The seven answers Lebanese SMBs actually give when you pitch them. Memorise these — each has a specific reply that works."
    >
      <div style={{ display: 'grid', gap: '10px' }}>
        {OBJECTIONS.map((o, i) => <ObjectionCard key={i} objection={o} />)}
      </div>
    </ResourceShell>
  )
}
