'use client'
// /resources/scripts — the 7 copy-paste openers.
// Each template card carries its #script-<slug> anchor.

import { useAffiliate } from '@/components/affiliate/AffiliateContext'
import { ResourceShell, LinkBar, TemplateCard, TEMPLATES, SourcesFooter } from '../_shared'

export default function ScriptsPage() {
  const { affiliate } = useAffiliate()
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yallagrow.net'
  const link = `${siteUrl}/?ref=${affiliate.ref_code}`
  const firstName = affiliate.full_name.split(' ')[0]

  return (
    <ResourceShell
      eyebrow="Playbook · 3 of 8"
      title="Copy-paste scripts"
      subtitle="Your referral link is baked into each. Replace [BRACKETED] with real details before you send. Never leave the brackets in."
    >
      <LinkBar link={link} />
      <div style={{ display: 'grid', gap: '12px' }}>
        {TEMPLATES.map(t => <TemplateCard key={t.slug} template={t} link={link} firstName={firstName} />)}
      </div>
      <SourcesFooter />
    </ResourceShell>
  )
}
