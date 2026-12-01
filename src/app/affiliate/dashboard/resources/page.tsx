'use client'
// Playbook index — the entry point to all sub-pages.
// Previously this was a 600-line single-scroll page with all 8 sections
// stacked. Karim: "still feels glitch, I need every section to be in
// one undersection page." Split into 8 real sub-routes; this index is
// the hub.
//
// What stays here: the intro math (the realistic monthly funnel) + a
// grid of 8 cards pointing to the sub-pages. Nothing else — users jump
// straight to the section they need.

import Link from 'next/link'
import { useAffiliate } from '@/components/affiliate/AffiliateContext'
import { LinkBar, SourcesFooter } from './_shared'
import type { IconName } from '@/components/ui/Icons'
import { Icon } from '@/components/ui/Icons'

interface SectionCard {
  slug: string
  title: string
  description: string
  icon: IconName
  accent: string  // CSS color for the icon chip
}

const SECTIONS: SectionCard[] = [
  { slug: 'leads',      title: 'Find leads',        description: '7 ranked lead sources for Lebanese SMBs.',                 icon: 'search',    accent: '#10a1db' },
  { slug: 'channels',   title: 'Channels',          description: 'WhatsApp, IG, phone, F2F, email. Benchmarks per channel.', icon: 'sparkle',   accent: '#8d5cff' },
  { slug: 'scripts',    title: 'Scripts',           description: '7 copy-paste openers. Your link is baked in.',             icon: 'edit',      accent: '#22c55e' },
  { slug: 'timing',     title: 'When to send',      description: 'Beirut-time windows + volume caps per channel.',           icon: 'bar-chart', accent: '#f59e0b' },
  { slug: 'objections', title: 'Objections',        description: 'The 7 Lebanese objections + how you answer each.',         icon: 'brain',     accent: '#e879f9' },
  { slug: 'dont',       title: 'What NOT to do',    description: '11 mistakes that drop reply rate under 1%.',               icon: 'close',     accent: '#ef4444' },
  { slug: 'pitch',      title: 'Pitch cheat-sheet', description: 'What YallaGrow is, in one sentence per field.',            icon: 'star',      accent: '#b79cff' },
  { slug: 'faq',        title: 'FAQ',               description: 'Payouts, limits, exclusions — the questions people ask.',  icon: 'help',      accent: '#94a3b8' },
]

export default function PlaybookIndexPage() {
  const { affiliate } = useAffiliate()
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yallagrow.net'
  const link = `${siteUrl}/?ref=${affiliate.ref_code}`

  return (
    <>
      <div style={{ marginBottom: '22px' }}>
        <div style={{ fontSize: '0.56rem', fontWeight: 700, color: 'var(--sky)', textTransform: 'uppercase', letterSpacing: '2.2px', marginBottom: '6px' }}>
          The affiliate playbook
        </div>
        <h1 style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800,
          fontSize: 'clamp(1.6rem, 3.8vw, 2.3rem)', lineHeight: 1.1,
          letterSpacing: '-0.9px', margin: 0, textWrap: 'balance',
        }}>Everything you need to close</h1>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: '8px 0 0', lineHeight: 1.55, maxWidth: '620px' }}>
          Each section lives on its own page. Open the one you need — leads, scripts, objections — no 2000-line scroll.
        </p>
      </div>

      <LinkBar link={link} />

      {/* The realistic monthly math — set expectations at the door */}
      <div style={{
        padding: '18px 20px',
        background: 'linear-gradient(135deg, rgba(141,92,255,0.12), rgba(16,161,219,0.04))',
        border: '1px solid rgba(141,92,255,0.25)',
        borderRadius: '14px',
        marginBottom: '28px',
      }}>
        <div style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: '#b79cff', marginBottom: '10px' }}>The math — read first</div>
        <div style={{ fontSize: '0.84rem', color: 'var(--white)', lineHeight: 1.6, marginBottom: '12px' }}>
          Realistic monthly funnel at Lebanese SMB cold rates (2026 industry benchmarks):
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
          {[
            { k: '300', v: 'well-targeted outreaches' },
            { k: '25–45', v: 'replies (~10%)' },
            { k: '5–8', v: 'real conversations' },
            { k: '2–3', v: 'clicks on your link' },
            { k: '1–2', v: 'deals closed' },
            { k: '$75–200', v: 'commission earned' },
          ].map(x => (
            <div key={x.k} style={{ padding: '10px 12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px' }}>
              <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.25rem', fontWeight: 800, color: 'var(--sky)', lineHeight: 1 }}>{x.k}</div>
              <div style={{ fontSize: '0.66rem', color: 'var(--text-dim)', marginTop: '4px' }}>{x.v}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: '10px', fontSize: '0.74rem', color: 'var(--text-dim)', lineHeight: 1.5 }}>
          Lower bound. Warm network + walk-ins push this 2–3×. Mass-blasting crashes it.
        </div>
      </div>

      {/* 8 section cards — the real split */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '12px',
      }}>
        {SECTIONS.map(s => (
          <Link
            key={s.slug}
            href={`/affiliate/dashboard/resources/${s.slug}`}
            className="yg-section-card"
            style={{
              padding: '18px 20px',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '14px',
              display: 'flex', flexDirection: 'column', gap: '12px',
              textDecoration: 'none', color: 'inherit',
              transition: 'all 0.2s',
              minHeight: '140px',
            }}
          >
            <div style={{
              width: '38px', height: '38px', borderRadius: '11px',
              background: `linear-gradient(135deg, ${s.accent}33, ${s.accent}14)`,
              border: `1px solid ${s.accent}55`,
              display: 'grid', placeItems: 'center',
              boxShadow: `0 6px 14px -6px ${s.accent}66`,
            }}>
              <Icon name={s.icon} size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--white)', letterSpacing: '-0.3px', lineHeight: 1.2 }}>{s.title}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: 1.5 }}>{s.description}</div>
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--sky)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              Open <span style={{ transition: 'transform 0.2s' }}>→</span>
            </div>
          </Link>
        ))}
      </div>

      <SourcesFooter />

      <style>{`
        .yg-section-card:hover {
          transform: translateY(-2px);
          border-color: rgba(16,161,219,0.35) !important;
          box-shadow: 0 14px 28px -12px rgba(16,161,219,0.3);
        }
      `}</style>
    </>
  )
}
