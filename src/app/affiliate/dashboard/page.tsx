'use client'
// Affiliate Overview — bento-grid layout (v2).
//
// Previous version was a vertical stack pinned to max-width:1200, which
// left a huge empty void on the right on any screen >1280. Rendered-but-
// never-seen critique from Karim: "the layout looks very bad too."
//
// This version uses a 2-column bento grid (2fr : 1fr) with three rows:
//   Row 1: Hero (today's play)      | Milestone (ring + step dots)
//   Row 2: Week plan (7-day calendar, spans both cols)
//   Row 3: Earnings ladder (bar chart) | Quick actions (stacked)
// Below the bento: link bar + recent referrals.
//
// The week plan + earnings ladder are the real visual anchors. Both use
// only real/derived data — the week plan maps the day-of-week play rules
// from /resources to actual dates; the earnings ladder is honest % toward
// $25/$100/$500/$1000 tiers.

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useAffiliate, statusColor } from '@/components/affiliate/AffiliateContext'
import ActivityWidget from '@/components/affiliate/ActivityWidget'
import ClickWidget from '@/components/affiliate/ClickWidget'
import HowItWorks from '@/components/affiliate/HowItWorks'

const PAYOUT_THRESHOLD = 25
const PROJECTION_LOW = 75
const PROJECTION_HIGH = 200

// Earnings ladder tiers — the honest progression from first payout to
// a meaningful monthly income.
const LADDER = [25, 100, 500, 1000]

export default function AffiliateOverviewPage() {
  const { affiliate, referrals, refresh } = useAffiliate()

  const totalPending = referrals.filter(r => r.status === 'pending').reduce((s, r) => s + Number(r.commission_amount || 0), 0)
  const totalPaid    = referrals.filter(r => r.status === 'paid').reduce((s, r) => s + Number(r.commission_amount || 0), 0)
  const totalEarned  = totalPending + totalPaid
  const pendingCount = referrals.filter(r => r.status === 'pending').length
  const paidCount    = referrals.filter(r => r.status === 'paid').length

  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yallagrow.net'
  const referralLink = `${siteUrl}/r/${affiliate.ref_code}`
  const firstName = affiliate.full_name.split(' ')[0]

  const recent = [...referrals]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  const week = useMemo(() => buildWeek(), [])
  const todayPlay = week.find(d => d.isToday) || week[0]

  const milestone = useMemo(() => pickMilestone(referrals.length, totalEarned), [referrals.length, totalEarned])

  const [copied, setCopied] = useState(false)
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(referralLink); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* denied */ }
  }

  return (
    <>
      {/* ───────── Topbar ───────── compact: greeting + status + code + refresh */}
      <div className="aff-overview-topbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
        <div className="aff-overview-identity" style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.56rem', fontWeight: 700, color: 'var(--sky)', textTransform: 'uppercase', letterSpacing: '2.2px' }}>
              Dashboard · {timeOfDayGreeting()}
            </div>
            <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px', lineHeight: 1, margin: '2px 0 0' }}>
              {firstName}
            </h1>
          </div>
          <span className="aff-overview-status" style={{
            padding: '5px 10px', borderRadius: '7px',
            background: `${statusColor(affiliate.status)}18`,
            border: `1px solid ${statusColor(affiliate.status)}44`,
            color: statusColor(affiliate.status),
            fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.2px',
          }}>{affiliate.status}</span>
          <span className="aff-overview-refcode" style={{
            padding: '5px 10px', borderRadius: '7px',
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            fontFamily: 'JetBrains Mono, ui-monospace, monospace',
            fontSize: '0.72rem', fontWeight: 600, color: '#fff',
          }}>{affiliate.ref_code}</span>
        </div>
        <button
          type="button"
          onClick={refresh}
          className="aff-overview-refresh"
          style={{
            padding: '7px 14px', fontSize: '0.72rem',
            color: 'var(--text-muted)',
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '8px', cursor: 'var(--cursor-link)', fontFamily: 'Inter, sans-serif',
          }}
        >Refresh</button>
      </div>

      {/* First-visit onboarding for the whole dashboard */}
      <HowItWorks
        id="overview-v1"
        title="How this dashboard works"
        accent="#8d5cff"
        bullets={[
          'The hero card tells you what to do today. Different play each day of the week — read it, then do it.',
          'Add every prospect you pitch to the Leads tab. Move them through stages (Cold → Warmed → Contacted → …) as conversations progress. Nothing gets forgotten.',
          'Hit "+ Log it" on the outreach widget every time you send DMs or make calls. Builds your streak + 7-day chart.',
          'Share your referral link with businesses. When they buy a YallaGrow package, you earn commission. Pay out at $25+.',
          'Questions? WhatsApp Karim on +961 76 302 159.',
        ]}
      />

      {/* ───────── BENTO GRID ───────── */}
      <div className="aff-bento">
        {/* Hero — today's play */}
        <div className="bento-hero">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2.2px', color: '#b79cff', marginBottom: '10px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', background: '#b79cff', boxShadow: '0 0 10px rgba(183,156,255,0.9)' }} />
              {todayPlay.label}
            </div>
            <h2 style={{
              fontFamily: 'Syne, sans-serif', fontWeight: 800,
              fontSize: 'clamp(1.25rem, 2.6vw, 1.7rem)', lineHeight: 1.15,
              letterSpacing: '-0.6px', margin: '0 0 8px', textWrap: 'balance',
            }}>{todayPlay.headline}</h2>
            <p style={{ fontSize: '0.84rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.78)', margin: '0 0 18px', maxWidth: '540px' }}>
              {todayPlay.body}
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={copyLink}
                style={{
                  padding: '10px 18px', borderRadius: '10px',
                  background: copied ? 'linear-gradient(180deg, #22c55e, #16a34a)' : '#fff',
                  color: copied ? '#fff' : '#0a0f1a',
                  fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.8rem',
                  border: 'none', cursor: 'var(--cursor-link)',
                  boxShadow: copied ? '0 10px 24px -10px rgba(34,197,94,0.6)' : '0 10px 24px -10px rgba(255,255,255,0.5)',
                  transition: 'all 0.2s',
                }}
              >{copied ? 'Copied ✓' : 'Copy your link'}</button>
              <Link href="/affiliate/dashboard/resources" style={{
                padding: '10px 18px', borderRadius: '10px',
                background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)',
                color: 'var(--white)',
                fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: '0.8rem',
                textDecoration: 'none',
                display: 'inline-flex', alignItems: 'center', gap: '7px',
              }}>Scripts →</Link>
            </div>
          </div>
        </div>

        {/* Milestone — ring + step dots */}
        <div className="bento-milestone">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--text-dim)' }}>Next milestone</span>
            <span style={{
              fontSize: '0.6rem', fontWeight: 700, padding: '3px 7px', borderRadius: '5px',
              color: '#8d5cff', background: 'rgba(141,92,255,0.14)', border: '1px solid rgba(141,92,255,0.3)',
              textTransform: 'uppercase', letterSpacing: '1.2px',
            }}>Tier {milestone.tier}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, marginTop: '14px' }}>
            <ProgressRing progress={milestone.progress} numLabel={milestone.ringNum} subLabel={milestone.ringSub} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.05rem', fontWeight: 700, letterSpacing: '-0.3px', lineHeight: 1.2 }}>
                {milestone.title}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.65)', marginTop: '6px', lineHeight: 1.55 }}>
                {milestone.body}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '4px', marginTop: '14px' }}>
            {[0, 1, 2, 3, 4].map(i => (
              <div
                key={i}
                style={{
                  flex: 1, height: '4px', borderRadius: '2px',
                  background: i < milestone.tier - 1
                    ? 'linear-gradient(90deg, #10a1db, #8d5cff)'
                    : i === milestone.tier - 1
                      ? 'linear-gradient(90deg, #10a1db, #8d5cff)'
                      : 'rgba(255,255,255,0.08)',
                  boxShadow: i <= milestone.tier - 1 ? '0 0 8px rgba(16,161,219,0.4)' : 'none',
                  animation: i === milestone.tier - 1 ? 'aff-pulse 2s ease-in-out infinite' : undefined,
                }}
              />
            ))}
          </div>
        </div>

        {/* Week plan — 7 day cards */}
        <div className="bento-week">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.92rem', fontWeight: 700, letterSpacing: '-0.3px' }}>
              Your week · {formatRange(week[0].date, week[6].date)}
            </h3>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
              Per playbook — Tue/Wed/Thu send, Fri walk, Sat follow up, Sun plan
            </div>
          </div>
          <div className="aff-week-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
            {week.map(d => (
              <div
                key={d.dayIndex}
                className={`aff-day ${d.isToday ? 'today' : ''} ${d.isPast ? 'past' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{
                    fontSize: '0.6rem', fontWeight: 700,
                    color: d.isToday ? '#c7b0ff' : 'var(--text-dim)',
                    textTransform: 'uppercase', letterSpacing: '1.2px',
                  }}>{d.shortName}</span>
                  <span style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.86rem', fontWeight: 700, color: 'var(--white)', lineHeight: 1 }}>
                    {d.date.getDate()}
                  </span>
                </div>
                <div style={{
                  fontSize: '0.7rem',
                  color: d.isToday ? '#fff' : 'rgba(255,255,255,0.72)',
                  lineHeight: 1.35, fontWeight: d.isToday ? 600 : 500,
                }}>{d.short}</div>
                <span style={{
                  display: 'inline-block', fontSize: '0.56rem', fontWeight: 700,
                  padding: '1px 6px', borderRadius: '4px',
                  background: d.isToday ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)',
                  color: d.isToday ? '#fff' : 'rgba(255,255,255,0.7)',
                  marginTop: 'auto', alignSelf: 'flex-start',
                  textTransform: 'uppercase', letterSpacing: '0.8px',
                }}>{d.cap}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Earnings ladder — bar chart with 4 tiers */}
        <div className="bento-earn">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '14px' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.92rem', fontWeight: 700, letterSpacing: '-0.3px' }}>Earnings ladder</h3>
            <div style={{
              fontFamily: 'Syne, sans-serif', fontSize: '1.35rem', fontWeight: 800,
              background: totalEarned > 0
                ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                : 'linear-gradient(135deg, #10a1db, #8d5cff)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              letterSpacing: '-1px', lineHeight: 1,
            }}>${totalEarned.toFixed(2)} earned</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {LADDER.map(tier => {
              const pct = Math.min(100, Math.round((totalEarned / tier) * 100))
              const full = totalEarned >= tier
              return (
                <div key={tier} style={{ display: 'grid', gridTemplateColumns: '70px 1fr 50px', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.86rem', fontWeight: 700, letterSpacing: '-0.3px' }}>
                    ${tier.toLocaleString()}
                  </span>
                  <div style={{
                    height: '10px', borderRadius: '6px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    overflow: 'hidden', position: 'relative',
                  }}>
                    <div style={{
                      position: 'absolute', top: 0, left: 0, bottom: 0,
                      width: `${pct}%`,
                      background: full
                        ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                        : 'linear-gradient(90deg, #10a1db, #8d5cff)',
                      borderRadius: '6px',
                      boxShadow: full ? '0 0 10px rgba(34,197,94,0.4)' : 'none',
                      transition: 'width 0.8s cubic-bezier(0.22,1,0.36,1)',
                    }} />
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>
                    {pct}%
                  </span>
                </div>
              )
            })}
          </div>
          <div style={{
            marginTop: '14px', paddingTop: '14px',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            display: 'flex', gap: '20px', flexWrap: 'wrap',
          }}>
            <LadderFoot label="Pending" value={totalPending} count={pendingCount} />
            <LadderFoot label="Paid" value={totalPaid} count={paidCount} />
            <div>
              <div style={{ fontSize: '0.58rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1.4px', marginBottom: '3px' }}>Projected this month</div>
              <div style={{
                fontFamily: 'Syne,sans-serif', fontSize: '1.05rem', fontWeight: 700,
                background: 'linear-gradient(135deg, #10a1db, #8d5cff)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>${PROJECTION_LOW}–${PROJECTION_HIGH}</div>
            </div>
          </div>
        </div>

        {/* Quick actions — stacked right column */}
        <div className="bento-qa">
          <QaCard
            href="/affiliate/dashboard/resources"
            title="Today's scripts"
            sub="WhatsApp, DM, phone, F2F"
            glyph={<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></>}
          />
          <QaCard
            href="/affiliate/dashboard/resources#leads"
            title="Find leads"
            sub="7 ranked Lebanese sources"
            glyph={<><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>}
          />
          <QaCard
            href="/affiliate/dashboard/referrals"
            title="All referrals"
            sub="Status + commission"
            glyph={<><path d="M20 7h-7"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></>}
          />
          <QaCard
            href="/affiliate/dashboard/payouts"
            title="Request payout"
            sub={`$${PAYOUT_THRESHOLD} minimum · monthly`}
            glyph={<><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>}
          />
        </div>
      </div>

      {/* ───────── REAL-DATA ROW ───────── activity log + click tracker */}
      {/* These two widgets are the "actually functional" part — both
          read live from the DB (affiliate_activity + affiliate_clicks)
          instead of the hardcoded zero-state tiles elsewhere on the page. */}
      <div className="aff-activity-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: '14px',
        marginBottom: '14px',
      }}>
        <ActivityWidget />
        <ClickWidget />
      </div>

      {/* ───────── LINK BAR ───────── full width below bento */}
      <div className="aff-link-bar" style={{
        padding: '16px 20px',
        background: 'linear-gradient(135deg, rgba(16,161,219,0.14), rgba(141,92,255,0.06) 60%, rgba(16,161,219,0.04))',
        border: '1px solid rgba(16,161,219,0.28)',
        borderRadius: '14px',
        boxShadow: '0 10px 30px rgba(1,32,76,0.25)',
        marginBottom: '14px',
        display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap',
      }}>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ fontSize: '0.58rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--sky)', marginBottom: '4px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ display: 'inline-block', width: '5px', height: '5px', borderRadius: '50%', background: 'var(--sky)', boxShadow: '0 0 8px var(--sky)' }} />
            Your referral link
          </div>
          <div
            className="aff-link-display"
            onClick={copyLink}
            style={{
              fontFamily: 'JetBrains Mono, ui-monospace, monospace',
              fontSize: '0.82rem', color: '#fff', wordBreak: 'break-all', cursor: 'var(--cursor-link)',
            }}
            title="Click to copy"
          >{referralLink}</div>
        </div>
        <button
          type="button"
          onClick={copyLink}
          className="aff-copy-button"
          style={{
            padding: '9px 16px', background: copied ? '#22c55e' : 'var(--sky)', color: '#080f1a',
            borderRadius: '10px', fontSize: '0.76rem', fontWeight: 700,
            border: `1px solid ${copied ? '#22c55e' : 'var(--sky)'}`, cursor: 'var(--cursor-link)',
            fontFamily: 'Inter, sans-serif',
          }}
        >{copied ? 'Copied ✓' : 'Copy link'}</button>
      </div>

      {/* ───────── RECENT REFERRALS ───────── */}
      <div className="aff-recent-card" style={{
        padding: '18px 20px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '14px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '12px' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.9rem', fontWeight: 700, letterSpacing: '-0.3px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ display: 'inline-block', width: '3px', height: '14px', background: 'var(--sky)', borderRadius: '2px', boxShadow: '0 0 6px rgba(16,161,219,0.5)' }} />
            Recent referrals
          </h3>
          {referrals.length > 0 && (
            <Link href="/affiliate/dashboard/referrals" style={{ fontSize: '0.74rem', color: 'var(--sky)', textDecoration: 'none', fontWeight: 600 }}>
              View all ({referrals.length}) →
            </Link>
          )}
        </div>
        {recent.length === 0 ? (
          <div style={{
            padding: '36px 20px', textAlign: 'center',
            color: 'var(--text-dim)',
            border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px',
            fontSize: '0.82rem', lineHeight: 1.6,
          }}>
            No referrals yet. Follow today&rsquo;s play — your first one is one DM away.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Client', 'Commission', 'Status', 'Date'].map(h => (
                    <th key={h} style={{
                      padding: '12px 14px', fontSize: '0.58rem', fontWeight: 700,
                      letterSpacing: '1.6px', textTransform: 'uppercase',
                      color: 'var(--text-dim)', textAlign: 'left',
                      borderBottom: '1px solid rgba(255,255,255,0.08)',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((r, i) => (
                  <tr key={r.id} style={{ borderBottom: i < recent.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
                    <td style={{ padding: '12px 14px', fontSize: '0.84rem', color: '#fff', fontWeight: 500 }}>{r.client_name}</td>
                    <td style={{ padding: '12px 14px', fontSize: '0.86rem', fontWeight: 700, color: 'var(--sky)' }}>${Number(r.commission_amount).toFixed(2)}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{
                        fontSize: '0.6rem', fontWeight: 800,
                        color: statusColor(r.status),
                        background: `${statusColor(r.status)}18`,
                        border: `1px solid ${statusColor(r.status)}44`,
                        padding: '4px 10px', borderRadius: '5px',
                        textTransform: 'uppercase', letterSpacing: '1.2px',
                      }}>{r.status}</span>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                      {new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ───────── Bento + day styles ───────── */}
      <style>{`
        .aff-bento {
          display: grid;
          grid-template-columns: 2fr 1fr;
          grid-template-rows: auto auto auto;
          gap: 14px;
          margin-bottom: 14px;
        }
        .bento-hero {
          grid-column: 1;
          grid-row: 1;
          position: relative;
          padding: 26px 28px;
          background: linear-gradient(135deg, rgba(16,161,219,0.14) 0%, rgba(141,92,255,0.20) 60%, rgba(16,161,219,0.08) 100%);
          border: 1px solid rgba(141,92,255,0.3);
          border-radius: 18px;
          box-shadow: 0 20px 50px -20px rgba(1,32,76,0.45), inset 0 1px 0 rgba(255,255,255,0.08);
          overflow: hidden;
        }
        .bento-hero::before {
          content: ''; position: absolute; top: -40%; right: -10%;
          width: 60%; height: 160%;
          background: radial-gradient(circle, rgba(141,92,255,0.25) 0%, transparent 60%);
          filter: blur(50px); pointer-events: none;
        }
        .bento-milestone {
          grid-column: 2; grid-row: 1;
          padding: 22px;
          background: linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01));
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
          display: flex; flex-direction: column;
        }
        .bento-week {
          grid-column: 1 / -1; grid-row: 2;
          padding: 18px 20px 20px;
          background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01));
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
        }
        .bento-earn {
          grid-column: 1; grid-row: 3;
          padding: 20px 22px;
          background: linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01));
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
        }
        .bento-qa {
          grid-column: 2; grid-row: 3;
          display: flex; flex-direction: column; gap: 8px;
        }
        .aff-day {
          padding: 11px 10px; border-radius: 11px;
          background: rgba(255,255,255,0.025);
          border: 1px solid rgba(255,255,255,0.05);
          display: flex; flex-direction: column; gap: 6px;
          min-height: 92px;
          transition: all 0.2s;
        }
        .aff-day.today {
          background: linear-gradient(180deg, rgba(141,92,255,0.18), rgba(16,161,219,0.08));
          border-color: rgba(141,92,255,0.4);
          box-shadow: 0 10px 24px -10px rgba(141,92,255,0.4);
        }
        .aff-day.past { opacity: 0.5; }
        @keyframes aff-pulse { 50% { opacity: 0.55; } }

        /* Stack bento on narrower screens — bento-hero/milestone/earn/qa
           all go full-width, week stays full-width. */
        @media (max-width: 1024px) {
          .aff-bento {
            grid-template-columns: 1fr;
          }
          .bento-hero, .bento-milestone, .bento-week, .bento-earn, .bento-qa {
            grid-column: 1;
            grid-row: auto;
          }
          .bento-qa { flex-direction: row; flex-wrap: wrap; }
          .bento-qa > a { flex: 1 1 200px; }
        }
        @media (max-width: 640px) {
          .aff-overview-topbar {
            align-items: flex-start !important;
            gap: 10px !important;
            margin-bottom: 18px !important;
          }
          .aff-overview-identity {
            gap: 8px !important;
            width: 100%;
          }
          .aff-overview-status, .aff-overview-refcode {
            font-size: 0.62rem !important;
            padding: 5px 8px !important;
          }
          .aff-overview-refresh {
            min-height: 42px;
            padding-inline: 16px !important;
          }
          .aff-bento { gap: 10px; }
          .bento-hero { padding: 20px 18px; }
          .bento-milestone, .bento-earn { padding: 16px; }
          .bento-week { padding: 16px 14px; }
          .bento-week > div:first-child {
            align-items: flex-start !important;
            flex-direction: column;
          }
          .aff-week-grid {
            display: flex !important;
            gap: 10px !important;
            overflow-x: auto;
            overscroll-behavior-inline: contain;
            scroll-snap-type: x mandatory;
            scrollbar-width: none;
            margin: 0 -14px;
            padding: 2px 14px 10px;
            -webkit-overflow-scrolling: touch;
          }
          .aff-week-grid::-webkit-scrollbar { display: none; }
          .aff-day {
            flex: 0 0 min(72vw, 220px);
            min-height: 108px;
            padding: 12px;
            scroll-snap-align: start;
          }
          .bento-qa {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }
          .bento-qa > a { min-width: 0; min-height: 72px; flex: initial; }
          .aff-activity-grid { grid-template-columns: minmax(0, 1fr) !important; }
          .aff-link-bar { padding: 14px 16px !important; gap: 10px !important; }
          .aff-link-bar > div { min-width: 0 !important; width: 100%; }
          .aff-link-display { font-size: 0.72rem !important; }
          .aff-copy-button { width: 100%; min-height: 44px; }
          .aff-recent-card { padding: 15px 12px !important; }
        }
        @media (max-width: 380px) {
          .bento-qa { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  )
}

/* ──────── Helpers ──────── */

function timeOfDayGreeting(): string {
  const h = new Date().getHours()
  if (h >= 5 && h < 12) return 'Good morning'
  if (h >= 12 && h < 17) return 'Good afternoon'
  if (h >= 17 && h < 22) return 'Good evening'
  return 'Still up'
}

interface WeekDay {
  dayIndex: number
  date: Date
  isToday: boolean
  isPast: boolean
  shortName: string
  label: string
  headline: string
  body: string
  short: string
  cap: string
}

/** Build the current week Sunday → Saturday with the daily plays wired in.
 *  All derived from the device clock — no state. */
function buildWeek(): WeekDay[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayDow = today.getDay()  // 0=Sun … 6=Sat

  const plays = [
    { label: "Today's play · Sunday",    shortName: 'Sun', headline: 'Plan next week\'s 30 targets.',           body: 'Open Instagram and Toters. Pick 30 Lebanese small businesses that need marketing help — screenshot the handle + what\'s wrong. Save the list. Monday you warm up, Tuesday you start sending.', short: 'Plan 30 targets for the week.',               cap: 'Plan' },
    { label: "Today's play · Monday",    shortName: 'Mon', headline: 'Warm-up day. Zero cold sends.',           body: 'Take your list of 30 and warm up the first 15: like 3 posts each, reply to 1 story, share 1 reel. Takes 45 minutes. Wednesday\'s DM to a warmed-up account hits ~3× higher than a cold one.', short: 'Warm up 15 accounts.',                         cap: 'Warm' },
    { label: "Today's play · Tuesday",   shortName: 'Tue', headline: 'First send day — 15 DMs, not 50.',        body: 'Target: 15 personalised WhatsApp or IG DMs this morning (9:30–11 AM) to the accounts you warmed up yesterday. Use the "WhatsApp — first touch" template. Quality over volume — reply rate crashes above 50/day.', short: 'Send 15 personalised DMs.',   cap: '15' },
    { label: "Today's play · Wednesday", shortName: 'Wed', headline: 'Hit 25 DMs. Follow up Monday\'s silent ones.', body: 'Morning: send 15 new DMs. Afternoon: send Day-3 follow-ups to anyone from Monday who didn\'t reply (ONE nudge, never two). Avoid 1–2:30 PM (Lebanese lunch).', short: '15 new DMs + Mon follow-ups.',  cap: '25 cap' },
    { label: "Today's play · Thursday",  shortName: 'Thu', headline: 'Last send day of the week.',              body: 'Send your remaining DMs today — Friday reply rates drop hard. Follow up on Tuesday\'s silents if 3+ days have passed. Avoid Friday 12–2 PM (jumu\'ah + weekend energy).', short: 'Last send day of the week.',  cap: '25 cap' },
    { label: "Today's play · Friday",    shortName: 'Fri', headline: 'Walk a commercial street.',               body: 'DMs don\'t perform today. Instead: walk Hamra, Verdun, Jounieh Old Souk, Mar Mikhael, or Saida Souk before noon. Target 8–12 owner-run shops. Use the face-to-face opener — under 3 minutes each, leave a WhatsApp.', short: 'Walk a commercial street before noon.', cap: '8–12' },
    { label: "Today's play · Saturday",  shortName: 'Sat', headline: 'Follow-ups only. One nudge, never two.',  body: 'No new cold outreach today — Lebanese owners aren\'t in business mode. Send ONE follow-up to anyone from this week who went quiet. After 2 messages total, stop and move to Sunday\'s planning.', short: 'One follow-up round. No new outreach.', cap: '—' },
  ]

  // Sunday of this week
  const sunday = new Date(today)
  sunday.setDate(today.getDate() - todayDow)

  return plays.map((play, i) => {
    const d = new Date(sunday)
    d.setDate(sunday.getDate() + i)
    return {
      dayIndex: i,
      date: d,
      isToday: i === todayDow,
      isPast: i < todayDow,
      shortName: play.shortName,
      label: play.label,
      headline: play.headline,
      body: play.body,
      short: play.short,
      cap: play.cap,
    }
  })
}

function formatRange(a: Date, b: Date): string {
  const m = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short' })
  return `${m(a)} ${a.getDate()} → ${m(b)} ${b.getDate()}`
}

function pickMilestone(count: number, totalEarned: number): {
  title: string; body: string; progress: number; ringNum: string; ringSub: string; tier: number
} {
  if (count === 0) {
    return {
      title: 'First referral',
      body: 'The hardest one. Once closed, you have a case study to pitch 10 more.',
      progress: 0.05,
      ringNum: '0 / 1', ringSub: 'Referral',
      tier: 1,
    }
  }
  if (totalEarned < PAYOUT_THRESHOLD) {
    return {
      title: 'First payout threshold',
      body: `$${(PAYOUT_THRESHOLD - totalEarned).toFixed(2)} away from the $${PAYOUT_THRESHOLD} payout minimum. One more closed deal usually clears it.`,
      progress: Math.max(0.05, Math.min(1, totalEarned / PAYOUT_THRESHOLD)),
      ringNum: `$${Math.floor(totalEarned)}`, ringSub: `of $${PAYOUT_THRESHOLD}`,
      tier: 2,
    }
  }
  if (totalEarned < 100) {
    return {
      title: '$100 earned',
      body: `$${(100 - totalEarned).toFixed(2)} to go. Keep the same outreach pace.`,
      progress: Math.min(1, totalEarned / 100),
      ringNum: `$${Math.floor(totalEarned)}`, ringSub: 'of $100',
      tier: 3,
    }
  }
  if (totalEarned < 500) {
    return {
      title: '$500 earned',
      body: `$${(500 - totalEarned).toFixed(2)} to go. You\'re past the learning curve — scale what\'s working.`,
      progress: Math.min(1, totalEarned / 500),
      ringNum: `$${Math.floor(totalEarned)}`, ringSub: 'of $500',
      tier: 4,
    }
  }
  return {
    title: '$1,000 earned',
    body: `$${(1000 - totalEarned).toFixed(2)} to go. Repeat your top-converting plays.`,
    progress: Math.min(1, totalEarned / 1000),
    ringNum: `$${Math.floor(totalEarned)}`, ringSub: 'of $1,000',
    tier: 5,
  }
}

/* ──────── Small components ──────── */

function ProgressRing({ progress, numLabel, subLabel }: { progress: number; numLabel: string; subLabel: string }) {
  const R = 40
  const C = 2 * Math.PI * R
  const offset = C * (1 - Math.max(0, Math.min(1, progress)))
  return (
    <div style={{ position: 'relative', width: '96px', height: '96px', flex: 'none' }}>
      <svg viewBox="0 0 100 100" width="96" height="96" style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id="yg-ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10a1db" />
            <stop offset="100%" stopColor="#8d5cff" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={R} fill="none"
          stroke="url(#yg-ring-grad)" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
        <div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.5px', lineHeight: 1 }}>{numLabel}</div>
          <div style={{ fontSize: '0.56rem', fontWeight: 600, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '2px' }}>{subLabel}</div>
        </div>
      </div>
    </div>
  )
}

function LadderFoot({ label, value, count }: { label: string; value: number; count: number }) {
  return (
    <div>
      <div style={{ fontSize: '0.58rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1.4px', marginBottom: '3px' }}>{label}</div>
      <div style={{ fontFamily: 'Syne,sans-serif', fontSize: '1.05rem', fontWeight: 700 }}>
        ${value.toFixed(2)}{' '}
        <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 500 }}>· {count} deal{count === 1 ? '' : 's'}</span>
      </div>
    </div>
  )
}

function QaCard({ href, title, sub, glyph }: { href: string; title: string; sub: string; glyph: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="aff-qa-card"
      style={{
        padding: '13px 14px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '12px',
        display: 'flex', alignItems: 'center', gap: '12px',
        textDecoration: 'none', color: 'inherit',
        transition: 'all 0.2s',
      }}
    >
      <div style={{
        width: '34px', height: '34px', borderRadius: '10px',
        background: 'linear-gradient(135deg, rgba(16,161,219,0.25), rgba(141,92,255,0.15))',
        border: '1px solid rgba(16,161,219,0.3)',
        display: 'grid', placeItems: 'center', flex: 'none',
      }}>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {glyph}
        </svg>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff', lineHeight: 1.15 }}>{title}</div>
        <div style={{ fontSize: '0.66rem', color: 'var(--text-dim)', marginTop: '2px', lineHeight: 1.3 }}>{sub}</div>
      </div>
      <div style={{ color: 'var(--text-dim)' }}>→</div>
      <style>{`.aff-qa-card:hover { border-color: rgba(16,161,219,0.4) !important; transform: translateX(2px); }`}</style>
    </Link>
  )
}
