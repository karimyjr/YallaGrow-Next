'use client'
// Affiliate Overview — the action-first landing page.
// Previous version was 4 equal tiles all at $0 + a link bar + a 5-row
// teaser. Karim's critique: "feels weak, no one gonna get me customers
// from this." The dashboard can't close deals, but it can make the next
// move obvious. This page does three jobs:
//   1. Tells the affiliate what to do right now (daily play, rotated by
//      day-of-week per the research in /resources — Tue/Wed/Thu send,
//      Fri face-to-face, Sat follow-up, Sun plan).
//   2. Shows them real money math (projection range based on the funnel
//      from the resources playbook) + progress to next milestone.
//   3. Keeps the full pipeline + recent referrals visible once there's
//      data, instead of showing 4 empty tiles on day one.

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useAffiliate, statusColor } from '@/components/affiliate/AffiliateContext'
import { PageHeader, StatusPill, pillButton } from '@/components/affiliate/AffiliateUI'

// Payout threshold — must match the real backend rule (see affiliate FAQ).
const PAYOUT_THRESHOLD = 25

// Realistic monthly commission range at Lebanese SMB conversion rates
// (300 well-targeted outreaches → 1–2 deals → $75–$200 commission).
// Sourced from the resources playbook; keep this in sync if you change
// the math there.
const PROJECTION_LOW = 75
const PROJECTION_HIGH = 200

export default function AffiliateOverviewPage() {
  const { affiliate, referrals, refresh } = useAffiliate()

  const totalPending = referrals.filter(r => r.status === 'pending').reduce((s, r) => s + Number(r.commission_amount || 0), 0)
  const totalPaid    = referrals.filter(r => r.status === 'paid').reduce((s, r) => s + Number(r.commission_amount || 0), 0)
  const totalEarned  = totalPending + totalPaid
  const pendingCount = referrals.filter(r => r.status === 'pending').length
  const paidCount    = referrals.filter(r => r.status === 'paid').length

  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yallagrow.net'
  const referralLink = `${siteUrl}/?ref=${affiliate.ref_code}`
  const firstName = affiliate.full_name.split(' ')[0]

  // Teaser — most recent 5 referrals.
  const recent = [...referrals]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  // ─── Daily play ─── rotates by day-of-week (Beirut time, already the
  // user's tz since the page runs in their browser). Deterministic — no
  // state, no API call. Numbers match the volume caps in /resources.
  const play = useMemo(() => buildDailyPlay(), [])

  // ─── Progress toward next milestone ─── honest ladder:
  //   1. First referral (no data) — the hardest one
  //   2. First payout ($25 threshold)
  //   3. $100 earned
  //   4. $500 earned
  const milestone = useMemo(() => pickMilestone(referrals.length, totalEarned), [referrals.length, totalEarned])

  // Copy-link affordance (used by hero + link card).
  const [copied, setCopied] = useState(false)
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(referralLink); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* denied */ }
  }

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title={`${timeOfDayGreeting()}, ${firstName}`}
        right={<button onClick={refresh} style={pillButton}>Refresh</button>}
      />

      {/* Status pill inline under header */}
      <div style={{ marginTop: '-18px', marginBottom: '22px', paddingLeft: '2px', fontSize: '0.82rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <span>Your status:</span>
        <span style={{
          color: statusColor(affiliate.status), fontWeight: 700, textTransform: 'capitalize',
          padding: '3px 10px', borderRadius: '6px',
          background: `${statusColor(affiliate.status)}18`,
          border: `1px solid ${statusColor(affiliate.status)}44`,
          fontSize: '0.72rem', letterSpacing: '0.5px',
        }}>{affiliate.status}</span>
        <span>·</span>
        <span>Code <code style={{ fontFamily: 'JetBrains Mono, ui-monospace, monospace', color: 'var(--white)', fontWeight: 600 }}>{affiliate.ref_code}</code></span>
      </div>

      {/* ───────── HERO — today's play ───────── */}
      <div style={{
        position: 'relative',
        padding: '28px 32px',
        background: 'linear-gradient(135deg, rgba(16,161,219,0.14) 0%, rgba(141,92,255,0.18) 60%, rgba(16,161,219,0.08) 100%)',
        border: '1px solid rgba(141,92,255,0.3)',
        borderRadius: '20px',
        marginBottom: '28px',
        boxShadow: '0 20px 50px -20px rgba(1,32,76,0.45), inset 0 1px 0 rgba(255,255,255,0.08), 0 0 0 1px rgba(141,92,255,0.08)',
        overflow: 'hidden',
      }}>
        {/* Decorative glow */}
        <div aria-hidden="true" style={{
          position: 'absolute', top: '-40%', right: '-10%', width: '60%', height: '160%',
          background: 'radial-gradient(circle, rgba(141,92,255,0.25) 0%, transparent 60%)',
          filter: 'blur(50px)', pointerEvents: 'none',
        }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2.2px', color: '#b79cff', marginBottom: '10px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: '#b79cff', boxShadow: '0 0 10px rgba(183,156,255,0.9)' }} />
            {play.label}
          </div>
          <h2 style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: 'clamp(1.4rem, 3.4vw, 2rem)', lineHeight: 1.15,
            color: 'var(--white)', letterSpacing: '-0.8px',
            margin: '0 0 10px', textWrap: 'balance',
          }}>{play.headline}</h2>
          <p style={{
            fontSize: '0.9rem', lineHeight: 1.65, color: 'rgba(255,255,255,0.78)',
            margin: '0 0 20px', maxWidth: '540px',
          }}>{play.body}</p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={copyLink}
              style={{
                padding: '11px 20px', borderRadius: '11px',
                background: copied ? 'linear-gradient(180deg, #22c55e, #16a34a)' : '#fff',
                color: copied ? '#fff' : '#0a0f1a',
                fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.84rem',
                border: 'none', cursor: 'pointer',
                boxShadow: copied ? '0 10px 24px -10px rgba(34,197,94,0.6)' : '0 10px 24px -10px rgba(255,255,255,0.5)',
                transition: 'all 0.2s',
                display: 'inline-flex', alignItems: 'center', gap: '7px',
              }}
            >
              {copied ? 'Copied ✓' : 'Copy your link'}
            </button>
            <Link href="/affiliate/dashboard/resources" style={{
              padding: '11px 20px', borderRadius: '11px',
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)',
              color: 'var(--white)',
              fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: '0.84rem',
              textDecoration: 'none',
              display: 'inline-flex', alignItems: 'center', gap: '7px',
            }}>Open the playbook →</Link>
          </div>
        </div>
      </div>

      {/* ───────── SNAPSHOT + MILESTONE ───────── two columns on wide screens */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '16px',
        marginBottom: '28px',
      }}>
        {/* Money snapshot */}
        <div style={{
          padding: '22px 24px',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '18px',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 20px 40px -20px rgba(0,0,0,0.5)',
        }}>
          <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--text-dim)', marginBottom: '14px' }}>
            {totalEarned > 0 ? 'Your earnings' : 'Projected this month'}
          </div>
          {totalEarned > 0 ? (
            <>
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 'clamp(2.4rem, 5vw, 3.2rem)', fontWeight: 800, color: 'var(--white)', letterSpacing: '-2px', lineHeight: 1 }}>
                ${totalEarned.toFixed(2)}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                Across {referrals.length} referral{referrals.length === 1 ? '' : 's'}
              </div>
              <div style={{ display: 'flex', gap: '20px', marginTop: '18px', flexWrap: 'wrap' }}>
                <MoneyChip label="Pending" value={totalPending} count={pendingCount} color="#f59e0b" />
                <MoneyChip label="Paid" value={totalPaid} count={paidCount} color="#22c55e" />
              </div>
            </>
          ) : (
            <>
              <div style={{
                fontFamily: 'Syne, sans-serif', fontSize: 'clamp(2.4rem, 5vw, 3.2rem)', fontWeight: 800,
                background: 'linear-gradient(135deg, #10a1db, #8d5cff)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                letterSpacing: '-2px', lineHeight: 1,
              }}>${PROJECTION_LOW}–${PROJECTION_HIGH}</div>
              <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.78)', marginTop: '10px', lineHeight: 1.55 }}>
                Realistic range for 1–2 closed deals this month at Lebanese SMB conversion rates.
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '8px', lineHeight: 1.5 }}>
                Based on ~300 well-targeted outreaches a month. See the math in the{' '}
                <Link href="/affiliate/dashboard/resources" style={{ color: 'var(--sky)', textDecoration: 'none' }}>playbook</Link>.
              </div>
            </>
          )}
        </div>

        {/* Milestone ring */}
        <div style={{
          padding: '22px 24px',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '18px',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 20px 40px -20px rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: '22px',
        }}>
          <ProgressRing
            progress={milestone.progress}
            label={milestone.ringLabel}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--text-dim)', marginBottom: '6px' }}>Next milestone</div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.15rem', fontWeight: 700, color: 'var(--white)', letterSpacing: '-0.4px', lineHeight: 1.2 }}>
              {milestone.title}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)', marginTop: '8px', lineHeight: 1.55 }}>
              {milestone.body}
            </div>
          </div>
        </div>
      </div>

      {/* ───────── PIPELINE — only when there's data ───────── */}
      {referrals.length > 0 && (
        <div style={{
          padding: '22px 24px',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '16px',
          marginBottom: '28px',
        }}>
          <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--sky)', marginBottom: '16px' }}>Your pipeline</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
            <PipelineStep n={referrals.length} label="Referrals logged" color="#8d5cff" />
            <PipelineArrow />
            <PipelineStep n={pendingCount} label="Pending payout" color="#f59e0b" />
            <PipelineArrow />
            <PipelineStep n={paidCount} label="Paid" color="#22c55e" />
          </div>
        </div>
      )}

      {/* ───────── REFERRAL LINK — kept for quick access ───────── */}
      <div style={{
        padding: '18px 20px',
        background: 'linear-gradient(135deg, rgba(16,161,219,0.14), rgba(141,92,255,0.06) 60%, rgba(16,161,219,0.04))',
        border: '1px solid rgba(16,161,219,0.28)',
        borderRadius: '14px',
        marginBottom: '28px',
        boxShadow: '0 10px 30px rgba(1,32,76,0.25), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}>
        <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--sky)', marginBottom: '10px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--sky)', boxShadow: '0 0 8px var(--sky)' }} />
          Your referral link
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input
            readOnly
            value={referralLink}
            onClick={e => (e.target as HTMLInputElement).select()}
            style={{
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              padding: '11px 14px',
              color: 'var(--white)',
              flex: 1, minWidth: '240px',
              fontFamily: 'JetBrains Mono, ui-monospace, monospace',
              fontSize: '0.8rem',
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={copyLink}
            className="btn-primary"
            style={{ fontSize: '0.8rem', padding: '10px 18px' }}
          >
            {copied ? 'Copied ✓' : 'Copy link'}
          </button>
        </div>
      </div>

      {/* ───────── QUICK ACTIONS ───────── */}
      <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--text-dim)', marginBottom: '12px' }}>Jump to</div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '10px',
        marginBottom: '32px',
      }}>
        <ActionCard
          href="/affiliate/dashboard/resources"
          title="Today's scripts"
          sub="Copy-paste DMs, phone opener, F2F walk-in"
          glyph={<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />}
        />
        <ActionCard
          href="/affiliate/dashboard/resources#leads"
          title="Find leads"
          sub="7 ranked sources for Lebanese SMBs"
          glyph={<><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>}
        />
        <ActionCard
          href="/affiliate/dashboard/referrals"
          title="All referrals"
          sub="Full table with status + commission"
          glyph={<><path d="M20 7h-7"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></>}
        />
        <ActionCard
          href="/affiliate/dashboard/payouts"
          title="Request payout"
          sub={`$${PAYOUT_THRESHOLD} minimum — processed monthly`}
          glyph={<><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>}
        />
      </div>

      {/* ───────── RECENT REFERRALS TEASER ───────── */}
      {referrals.length > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '12px', gap: '12px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.05rem', fontWeight: 700, color: 'var(--white)', letterSpacing: '-0.3px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ display: 'inline-block', width: '3px', height: '16px', background: 'var(--sky)', borderRadius: '2px', boxShadow: '0 0 8px rgba(16,161,219,0.5)' }} />
                Recent referrals
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-dim)', marginTop: '4px', paddingLeft: '13px' }}>
                Latest {Math.min(recent.length, 5)} of {referrals.length}
              </div>
            </div>
            <Link href="/affiliate/dashboard/referrals" style={{ fontSize: '0.78rem', color: 'var(--sky)', textDecoration: 'none', fontWeight: 600 }}>
              View all →
            </Link>
          </div>

          <div style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '14px',
            overflow: 'hidden',
            boxShadow: '0 10px 28px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.04)',
          }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Client', 'Commission', 'Status', 'Date'].map(h => (
                      <th key={h} style={{
                        padding: '14px 18px', fontSize: '0.6rem', fontWeight: 700,
                        letterSpacing: '1.8px', textTransform: 'uppercase',
                        color: 'var(--text-dim)', textAlign: 'left',
                        borderBottom: '1px solid rgba(255,255,255,0.08)',
                        whiteSpace: 'nowrap', background: 'rgba(0,0,0,0.2)',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r, i) => (
                    <tr key={r.id} style={{ borderBottom: i < recent.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
                      <td style={{ padding: '14px 18px', fontSize: '0.84rem', color: 'var(--white)', fontWeight: 500 }}>{r.client_name}</td>
                      <td style={{ padding: '14px 18px', fontSize: '0.86rem', fontWeight: 700, color: 'var(--sky)' }}>${Number(r.commission_amount).toFixed(2)}</td>
                      <td style={{ padding: '14px 18px' }}><StatusPill status={r.status} /></td>
                      <td style={{ padding: '14px 18px', fontSize: '0.74rem', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
                        {new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  )
}

/* ──────── Helpers ──────── */

function timeOfDayGreeting(): string {
  // Beirut time = user's local (the page is client-rendered).
  const h = new Date().getHours()
  if (h >= 5 && h < 12) return 'Good morning'
  if (h >= 12 && h < 17) return 'Good afternoon'
  if (h >= 17 && h < 22) return 'Good evening'
  return 'Still up'
}

/** Day-of-week driven daily play. Deterministic — matches the volume caps
 *  in /resources so the two don't contradict. Index 0 = Sunday. */
function buildDailyPlay(): { label: string; headline: string; body: string } {
  const d = new Date()
  const day = d.getDay()  // 0=Sun … 6=Sat
  const plays = [
    // Sunday
    {
      label: "Today's play · Sunday",
      headline: 'Plan next week\'s 30 targets.',
      body: 'Open Instagram and Toters. Pick 30 Lebanese small businesses that need marketing help — screenshot the handle + what\'s wrong (feed, website, ads). Save the list. Monday you warm up, Tuesday you start sending.',
    },
    // Monday
    {
      label: "Today's play · Monday",
      headline: 'Warm-up day. Zero cold sends.',
      body: 'Take your list of 30 and warm up the first 15: like 3 posts each, reply to 1 story, share 1 reel. Takes 45 minutes. Wednesday\'s DM to a warmed-up account hits ~3× higher than a cold one.',
    },
    // Tuesday
    {
      label: "Today's play · Tuesday",
      headline: 'First send day — 15 DMs, not 50.',
      body: 'Target: 15 personalised WhatsApp or IG DMs this morning (9:30–11 AM) to the accounts you warmed up yesterday. Use the "WhatsApp — first touch" template. Quality over volume — reply rate crashes above 50/day.',
    },
    // Wednesday
    {
      label: "Today's play · Wednesday",
      headline: 'Hit 25 DMs. Follow up Monday\'s silent ones.',
      body: 'Morning: send 15 new DMs. Afternoon: send Day-3 follow-ups to anyone from Monday who didn\'t reply (use the follow-up template — ONE nudge, never two). Avoid 1–2:30 PM (Lebanese lunch).',
    },
    // Thursday
    {
      label: "Today's play · Thursday",
      headline: 'Last send day of the week.',
      body: 'Send your remaining DMs today — Friday reply rates drop hard. Follow up on Tuesday\'s silents if 3+ days have passed. Avoid Friday 12–2 PM (jumu\'ah + weekend energy).',
    },
    // Friday
    {
      label: "Today's play · Friday",
      headline: 'Walk a commercial street.',
      body: 'DMs don\'t perform today. Instead: walk Hamra, Verdun, Jounieh Old Souk, Mar Mikhael, or Saida Souk before noon. Target 8–12 owner-run shops. Use the face-to-face opener in the playbook — under 3 minutes each, leave a WhatsApp.',
    },
    // Saturday
    {
      label: "Today's play · Saturday",
      headline: 'Follow-ups only. One nudge, never two.',
      body: 'No new cold outreach today — Lebanese owners aren\'t in business mode. Send ONE follow-up to anyone from this week who went quiet. Day-3 template. After 2 messages total, stop and move on to Sunday\'s planning.',
    },
  ]
  return plays[day]
}

/** Pick the right milestone to show, based on where the affiliate is on
 *  the honest ladder. Returns progress 0..1 for the ring. */
function pickMilestone(count: number, totalEarned: number): { title: string; body: string; progress: number; ringLabel: string } {
  if (count === 0) {
    return {
      title: 'Get your first referral',
      body: 'The hardest one. Once you have one closed deal, you have a case study to pitch the next 10 prospects with.',
      progress: 0.05,  // visible sliver so the ring isn't empty
      ringLabel: '0 / 1',
    }
  }
  if (totalEarned < PAYOUT_THRESHOLD) {
    const pct = Math.max(0.05, Math.min(1, totalEarned / PAYOUT_THRESHOLD))
    return {
      title: 'First payout threshold',
      body: `You're $${(PAYOUT_THRESHOLD - totalEarned).toFixed(2)} away from the $${PAYOUT_THRESHOLD} payout minimum. One more closed deal usually clears it.`,
      progress: pct,
      ringLabel: `$${Math.floor(totalEarned)}`,
    }
  }
  if (totalEarned < 100) {
    return {
      title: '$100 earned',
      body: `$${(100 - totalEarned).toFixed(2)} to go. Keep the same outreach pace.`,
      progress: Math.min(1, totalEarned / 100),
      ringLabel: `$${Math.floor(totalEarned)}`,
    }
  }
  if (totalEarned < 500) {
    return {
      title: '$500 earned',
      body: `$${(500 - totalEarned).toFixed(2)} to go. You're past the learning curve — scale what\'s working.`,
      progress: Math.min(1, totalEarned / 500),
      ringLabel: `$${Math.floor(totalEarned)}`,
    }
  }
  return {
    title: '$1,000 earned',
    body: `$${(1000 - totalEarned).toFixed(2)} to go. Repeat your top-converting plays.`,
    progress: Math.min(1, totalEarned / 1000),
    ringLabel: `$${Math.floor(totalEarned)}`,
  }
}

/* ──────── Small components ──────── */

function MoneyChip({ label, value, count, color }: { label: string; value: number; count: number; color: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      <div style={{ fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color }}>{label}</div>
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.3rem', fontWeight: 700, color: 'var(--white)', letterSpacing: '-0.6px', lineHeight: 1 }}>${value.toFixed(2)}</div>
      <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>{count} deal{count === 1 ? '' : 's'}</div>
    </div>
  )
}

function ProgressRing({ progress, label }: { progress: number; label: string }) {
  // SVG ring — stroke-dashoffset animates. Fixed 92px to match card padding.
  const R = 40
  const C = 2 * Math.PI * R
  const offset = C * (1 - Math.max(0, Math.min(1, progress)))
  return (
    <div style={{ position: 'relative', width: '92px', height: '92px', flex: 'none' }}>
      <svg viewBox="0 0 100 100" width="92" height="92" style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id="yg-ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10a1db" />
            <stop offset="100%" stopColor="#8d5cff" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
        <circle
          cx="50" cy="50" r={R}
          fill="none"
          stroke="url(#yg-ring-grad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'grid', placeItems: 'center',
        fontFamily: 'Syne, sans-serif', fontSize: '0.92rem', fontWeight: 800, color: 'var(--white)', letterSpacing: '-0.3px',
      }}>{label}</div>
    </div>
  )
}

function PipelineStep({ n, label, color }: { n: number; label: string; color: string }) {
  return (
    <div style={{
      padding: '14px 16px',
      background: `linear-gradient(180deg, ${color}18, ${color}04)`,
      border: `1px solid ${color}44`,
      borderRadius: '12px',
      display: 'flex', flexDirection: 'column', gap: '4px',
    }}>
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: 'var(--white)', letterSpacing: '-0.8px', lineHeight: 1 }}>{n}</div>
      <div style={{ fontSize: '0.68rem', color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px' }}>{label}</div>
    </div>
  )
}

function PipelineArrow() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', color: 'var(--text-dim)' }}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </svg>
    </div>
  )
}

function ActionCard({ href, title, sub, glyph }: { href: string; title: string; sub: string; glyph: React.ReactNode }) {
  return (
    <Link href={href} style={{ textDecoration: 'none' }}>
      <div
        className="yg-action-card"
        style={{
          padding: '16px 18px',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '13px',
          height: '100%',
          display: 'flex', flexDirection: 'column', gap: '10px',
          transition: 'all 0.2s',
        }}>
        <div style={{
          width: '32px', height: '32px', borderRadius: '9px',
          background: 'linear-gradient(135deg, rgba(16,161,219,0.25), rgba(141,92,255,0.15))',
          border: '1px solid rgba(16,161,219,0.3)',
          display: 'grid', placeItems: 'center',
        }}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {glyph}
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.86rem', fontWeight: 700, color: 'var(--white)', lineHeight: 1.2 }}>{title}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '3px', lineHeight: 1.4 }}>{sub}</div>
        </div>
      </div>
      <style>{`
        .yg-action-card:hover {
          transform: translateY(-2px);
          border-color: rgba(16,161,219,0.35) !important;
          box-shadow: 0 10px 24px -10px rgba(16,161,219,0.3);
        }
      `}</style>
    </Link>
  )
}
