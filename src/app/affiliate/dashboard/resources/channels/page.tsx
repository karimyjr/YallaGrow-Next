'use client'
// /resources/channels — the channel matrix.
// Each channel card carries its #ch-<slug> anchor so sidebar sub-nav
// (WhatsApp, Instagram DM, Face-to-face, Phone, Email) jumps here.

import { useAffiliate } from '@/components/affiliate/AffiliateContext'
import { ResourceShell, LinkBar, ChannelCard, CHANNELS, SourcesFooter } from '../_shared'

export default function ChannelsPage() {
  const { affiliate } = useAffiliate()
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yallagrow.net'
  const link = `${siteUrl}/?ref=${affiliate.ref_code}`

  return (
    <ResourceShell
      eyebrow="Playbook · 2 of 8"
      title="Pick the channel"
      subtitle="2026 industry benchmarks. Match the channel to the business — don't blast one thing everywhere."
    >
      <LinkBar link={link} />
      <div style={{ display: 'grid', gap: '12px' }}>
        {CHANNELS.map(c => <ChannelCard key={c.anchor} channel={c} />)}
      </div>
      <SourcesFooter />
    </ResourceShell>
  )
}
