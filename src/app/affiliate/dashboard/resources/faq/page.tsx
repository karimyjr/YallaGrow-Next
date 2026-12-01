'use client'
// /resources/faq — payouts, limits, exclusions.

import { ResourceShell, FaqCard, FAQS } from '../_shared'

export default function FaqPage() {
  return (
    <ResourceShell
      eyebrow="Playbook · 8 of 8"
      title="FAQ"
      subtitle="The questions affiliates ask most — payouts, link tracking, what counts as a referral, what you can and can't do."
    >
      <div style={{ display: 'grid', gap: '10px' }}>
        {FAQS.map((f, i) => <FaqCard key={i} q={f.q} a={f.a} />)}
      </div>

      <div style={{
        marginTop: '22px',
        padding: '14px 18px',
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '12px',
        fontSize: '0.8rem',
        color: 'var(--text-muted)',
        textAlign: 'center',
        lineHeight: 1.6,
      }}>
        Something not here? WhatsApp Karim at{' '}
        <a href="https://wa.me/96176302159" style={{ color: 'var(--sky)', textDecoration: 'none' }}>+961 76 302 159</a>.
      </div>
    </ResourceShell>
  )
}
