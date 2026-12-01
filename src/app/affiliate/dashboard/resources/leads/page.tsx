'use client'
// /resources/leads — where to find leads.
// Imports from ../_shared.tsx. Each lead source has anchor id
// `leads-<slug>` so the sidebar children deep-link within this page.

import { useAffiliate } from '@/components/affiliate/AffiliateContext'
import { ResourceShell, LinkBar, LeadSourceCard, LEAD_SOURCES, SourcesFooter } from '../_shared'

export default function LeadsPage() {
  const { affiliate } = useAffiliate()
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yallagrow.net'
  const link = `${siteUrl}/?ref=${affiliate.ref_code}`

  return (
    <ResourceShell
      eyebrow="Playbook · 1 of 8"
      title="Where to find leads"
      subtitle="Ranked by yield for Lebanese SMBs. Burn free sources first before going cold."
    >
      <LinkBar link={link} />
      <div style={{ display: 'grid', gap: '10px' }}>
        {LEAD_SOURCES.map(s => <LeadSourceCard key={s.slug} source={s} />)}
      </div>
      <SourcesFooter />
    </ResourceShell>
  )
}
