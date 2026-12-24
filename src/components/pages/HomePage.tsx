'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Icon } from '@/components/ui/Icons'
import Marquee from '@/components/ui/Marquee'
import ManifestoSection from '@/components/ui/ManifestoSection'

// Small counter component
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let current = 0
    const step = Math.max(1, Math.ceil(target / 40))
    const interval = setInterval(() => {
      current += step
      if (current >= target) {
        current = target
        clearInterval(interval)
      }
      el.textContent = String(current)
    }, 40)
    return () => clearInterval(interval)
  }, [target])
  return (
    <>
      <span ref={ref}>0</span>
      {suffix && <em style={{ fontStyle: 'normal', color: 'var(--sky)' }}>{suffix}</em>}
    </>
  )
}

const PHILOSOPHY = [
  { title: 'Marketing Is an Investment', desc: 'Not an expense. Every dollar should have a purpose. Every campaign should solve a problem.' },
  { title: 'We Think Like Owners', desc: "Not just marketers. We're interested in revenue, retention, and sustainable growth." },
  { title: 'No Copy-Paste Strategies', desc: "We don't copy what works for others. We build what works specifically for you." },
  { title: 'Data, Psychology, Results', desc: 'Built on measurable outcomes — not trends, guesswork, or vanity metrics.' },
]

const SERVICES_PREVIEW = [
  { icon: 'target', title: 'Marketing Strategy', desc: 'Deep-dive analysis of your market, competitors, and customers — before a single post is created.', arrow: 'Enter the war room', color: 'rgba(16,161,219,0.08)' },
  { icon: 'phone', title: 'Social Media Management', desc: 'Full account management, content scheduling, and community engagement across all major platforms.', arrow: 'Step into the studio', color: 'rgba(106,70,217,0.08)' },
  { icon: 'dollar', title: 'Paid Advertising', desc: 'Meta and Google campaigns targeted with precision, optimized for return, not reach.', arrow: 'Enter the control room', color: 'rgba(37,135,197,0.08)' },
  { icon: 'palette', title: 'Branding', desc: 'Logo, identity, visual guidelines — a consistent brand that makes you instantly recognizable.', arrow: 'Visit the design studio', color: 'rgba(16,161,219,0.06)' },
  { icon: 'film', title: 'Content Creation', desc: 'Reels, carousels, stories, and visuals designed to stop the scroll and drive engagement that converts.', arrow: 'Enter the studio', color: 'rgba(106,70,217,0.07)' },
  { icon: 'globe', title: 'Website Development', desc: 'Fast, conversion-optimized websites that turn visitors into leads and leads into customers.', arrow: 'See the tech floor', color: 'rgba(24,96,146,0.08)' },
]

// Expanded from 4 to 5 steps (BlueDge-style: Assessment / Strategy /
// Implementation / Results / Review). Better maps to how work actually
// flows — strategy separates from understand, review separates from
// optimize. Each row is a column in the process grid.
const PROCESS = [
  { location: 'Reception',       num: '01', title: 'Understand', desc: 'Your business, market, audience, and competitors — before a single post goes live.' },
  { location: 'Strategy Room',   num: '02', title: 'Strategize', desc: 'Positioning, messaging, channel mix, and the 90-day plan. Written down, approved by you.' },
  { location: 'Studio',          num: '03', title: 'Build',      desc: 'Content, campaigns, creative, and the tracking that proves whether it worked.' },
  { location: 'Launch Center',   num: '04', title: 'Launch',     desc: 'Live on schedule, on brand, with clear KPIs from day one. No vanity metrics.' },
  { location: 'Analytics Room',  num: '05', title: 'Optimize',   desc: "Read the data, double down on what's working, kill what's not. Monthly review call." },
]

// Six questions pulled from the objections Karim actually hears on sales
// calls. Draft — Karim: edit copy to match how you answer these live, and
// prune anything that's not representative. Answers kept blunt, no fluff.
const FAQ = [
  {
    q: 'Are you really based in Lebanon?',
    a: "Yes. Karim is in Lebanon and runs the operation from here. The team is fully remote with occasional in-person kickoffs in the Saida/Beirut corridor. Every strategy call is with him directly — not a sales rep, not an account manager.",
  },
  {
    q: 'Is there a minimum contract?',
    a: "No. Month-to-month on every package. Cancel with 10 days' notice before the next billing date. We'd rather keep you because the work is good than because you signed a yearlong contract.",
  },
  {
    q: 'How do payments work with no USD in the bank?',
    a: "Three options: Whish Money (local wallet), OMT (any branch in Lebanon), or fresh USD cash at kickoff. No lollars, no bank-transfer games, no card fees. Invoices are in USD; you pay in whichever one is easiest.",
  },
  {
    q: 'Can you take over an existing ad account or Instagram?',
    a: "Yes. We audit what's there in the first week, keep what's working, and rebuild what's draining budget. You never lose access — we get added as a partner on your Meta Business Portfolio. You stay the owner.",
  },
  {
    q: 'Is ad spend included in the monthly price?',
    a: "No — and you shouldn't trust anyone who says it is. Ad spend goes directly from your card to Meta/Google/TikTok. Our fee covers strategy, creative, and management. Clearer billing, cleaner books, and you can see exactly what's being spent on ads vs. us.",
  },
  {
    q: 'How fast do I see results?',
    a: "Depends on the channel. Organic content needs 60–90 days to build traction. Paid ads can generate inquiries in week one but take 2–3 weeks to optimize. We set realistic benchmarks in the kickoff call so you know what 'working' looks like at day 30, day 60, and day 90.",
  },
]

// Real client case studies. Numbers verified with Karim 2026-10-22.
// If any detail is off, correct in-place — these are referenced on the
// home page and need to stay accurate.
// New or recently-onboarded clients. Shown as a minimal roster strip
// below the case studies — no metrics, no fabricated quotes. Only clients
// who have signed and agreed to be listed publicly.
const CURRENT_CLIENTS = [
  {
    name: 'Abo Taha Honey',
    nameAr: 'عسل أبو طه',
    handle: '@abotahahoney',
    url: 'https://www.instagram.com/abotahahoney/',
    industry: 'Lebanese honey · Saida',
    tag: 'Launched Dec 2026',
  },
]

const CASE_STUDIES = [
  {
    name: 'Rare Media',
    handle: '@rare_.media',
    url: 'https://www.instagram.com/rare_.media/',
    industry: 'Monetized TikTok Accounts',
    region: 'Lebanon → Côte d’Ivoire',
    duration: '6+ months',
    tier: 'Grow + Performance Partnership',
    metrics: [
      { value: '0 → 727', label: 'Followers (organic)' },
      { value: '$60/mo', label: 'Ad spend managed' },
      { value: 'High', label: 'DM → sale conversion' },
    ],
    summary: 'Launching a personal brand in a niche most Lebanese buyers don’t trust yet — selling monetized TikTok accounts. Full content system in Lebanese Arabic, hook-first short-form, and paid Meta ads managed by our media buyer. Still working together as they expand into Côte d’Ivoire.',
    quote: {
      text: 'Starting a business in a niche people are skeptical of means fighting trust before anything else. YallaGrow built the content and the credibility in parallel — DMs started converting into sales within the first few months.',
      author: 'Founder, Rare Media',
    },
  },
  {
    name: 'TAAMIR Engineering',
    handle: '@taamirlb',
    url: 'https://www.instagram.com/taamirlb/',
    industry: 'Structural Engineering & Contracting',
    region: 'Lebanon · B2B',
    duration: '2 months (Nov–Dec 2025)',
    tier: 'Branding + B2B content strategy',
    metrics: [
      { value: '0 → 223', label: 'Followers (B2B, high-intent)' },
      { value: '2', label: 'Project inquiries from IG' },
      { value: 'Both', label: 'Converted into contracts' },
    ],
    summary: 'Built a professional B2B presence from scratch for a Lebanese engineering firm. Targeted at architects, developers, and project owners — not consumers. Full brand identity, educational Arabic carousels, and 60 days of focused content aimed at high-value leads over vanity metrics.',
    quote: {
      text: 'We needed a brand that speaks to builders and project owners, not people scrolling for entertainment. YallaGrow got that from the first call and built content that actually brings real inquiries — not just likes.',
      author: 'Founder, TAAMIR Engineering',
    },
  },
]

// Single-card crossfade carousel. One card renders at a time;
// AnimatePresence(mode="wait") makes the old slide out before the new
// slides in — so cards never overlap. 320ms ease, no 3D transforms,
// no perspective, no lag.
function CaseStudyCarousel() {
  const [idx, setIdx] = useState(0)
  const [dir, setDir] = useState(1)   // +1 = next, -1 = prev (drives slide direction)
  const total = CASE_STUDIES.length
  const next = () => { setDir(1);  setIdx(i => (i + 1) % total) }
  const prev = () => { setDir(-1); setIdx(i => (i - 1 + total) % total) }
  const goTo = (i: number) => { setDir(i > idx ? 1 : -1); setIdx(i) }

  const cs = CASE_STUDIES[idx]

  return (
    <div style={{ position: 'relative', maxWidth: '920px', margin: '0 auto', padding: '32px 0 16px' }}>
      {/* Ambient glow */}
      <div aria-hidden="true" style={{
        position: 'absolute', inset: '10% 15% 20% 15%',
        background: 'radial-gradient(ellipse at center, rgba(16,161,219,0.14), transparent 65%)',
        filter: 'blur(50px)', pointerEvents: 'none', zIndex: 0,
      }} />

      {/* Card stage — fixed-height container so swaps don't jump */}
      <div style={{ position: 'relative', minHeight: 'clamp(460px, 48vw, 500px)', padding: '0 clamp(60px, 7vw, 76px)', zIndex: 1 }}>
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={cs.handle}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: 'linear-gradient(140deg, rgba(249,253,254,0.07), rgba(249,253,254,0.015) 60%)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              border: '1px solid rgba(16,161,219,0.2)',
              borderRadius: '24px',
              boxShadow: '0 28px 70px rgba(1,32,76,0.5), inset 0 1px 0 rgba(255,255,255,0.06)',
              padding: 'clamp(26px, 4vw, 44px) clamp(24px, 4vw, 44px) 30px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Top sheen */}
            <div aria-hidden="true" style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(16,161,219,0.5), transparent)',
            }} />

            {/* Top row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '22px', flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(1.3rem, 2.4vw, 1.7rem)', color: 'var(--white)', letterSpacing: '-0.5px', lineHeight: 1.1, marginBottom: '6px' }}>
                  {cs.name}
                </h3>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '0.5px', lineHeight: 1.5 }}>
                  {cs.industry} &middot; {cs.region}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', letterSpacing: '0.5px' }}>
                  {cs.duration}
                </div>
              </div>
              <a href={cs.url} target="_blank" rel="noopener" style={{ fontSize: '0.76rem', color: 'var(--sky)', textDecoration: 'none', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap' }}>
                {cs.handle} <Icon name="link" size={11} />
              </a>
            </div>

            {/* Quote */}
            <blockquote style={{ margin: 0, marginBottom: '26px' }}>
              <p style={{
                fontFamily: 'Syne, sans-serif',
                fontWeight: 500,
                fontSize: 'clamp(0.98rem, 1.7vw, 1.2rem)',
                lineHeight: 1.5,
                color: 'var(--white)',
                letterSpacing: '-0.2px',
                fontStyle: 'italic',
                marginBottom: '12px',
              }}>
                &ldquo;{cs.quote.text}&rdquo;
              </p>
              <footer style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                — {cs.quote.author}
              </footer>
            </blockquote>

            {/* Metrics */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '14px',
              padding: '18px 0 2px',
              borderTop: '1px solid rgba(16,161,219,0.18)',
            }}>
              {cs.metrics.map(m => (
                <div key={m.label}>
                  <div style={{
                    fontFamily: 'Syne, sans-serif',
                    fontWeight: 800,
                    fontSize: 'clamp(0.95rem, 1.7vw, 1.2rem)',
                    background: 'linear-gradient(135deg, var(--sky), var(--purple))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    letterSpacing: '-0.5px',
                    lineHeight: 1.1,
                    marginBottom: '4px',
                  }}>
                    {m.value}
                  </div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600, lineHeight: 1.3 }}>
                    {m.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Delivered */}
            <div style={{ fontSize: '0.64rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1.5px', fontWeight: 600, marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(249,253,254,0.05)' }}>
              Delivered: <span style={{ color: 'var(--sky)' }}>{cs.tier}</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Nav arrows — positioned inside the padded stage */}
      <button
        onClick={prev}
        aria-label="Previous case study"
        style={{
          position: 'absolute', left: '6px', top: '50%', transform: 'translateY(-50%)',
          width: '44px', height: '44px', borderRadius: '50%',
          background: 'rgba(6,12,20,0.7)', border: '1px solid rgba(16,161,219,0.3)',
          color: 'var(--white)', cursor: 'var(--cursor-link)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 10,
          backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
          transition: 'border-color 0.2s, background 0.2s',
          boxShadow: '0 10px 24px rgba(1,32,76,0.4)',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--sky)'; e.currentTarget.style.background = 'rgba(16,161,219,0.12)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(16,161,219,0.3)'; e.currentTarget.style.background = 'rgba(6,12,20,0.7)' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
      </button>

      <button
        onClick={next}
        aria-label="Next case study"
        style={{
          position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)',
          width: '44px', height: '44px', borderRadius: '50%',
          background: 'rgba(6,12,20,0.7)', border: '1px solid rgba(16,161,219,0.3)',
          color: 'var(--white)', cursor: 'var(--cursor-link)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 10,
          backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
          transition: 'border-color 0.2s, background 0.2s',
          boxShadow: '0 10px 24px rgba(1,32,76,0.4)',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--sky)'; e.currentTarget.style.background = 'rgba(16,161,219,0.12)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(16,161,219,0.3)'; e.currentTarget.style.background = 'rgba(6,12,20,0.7)' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
      </button>

      {/* Dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '22px' }}>
        {CASE_STUDIES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Go to case study ${i + 1}`}
            style={{
              width: i === idx ? '28px' : '8px',
              height: '8px',
              borderRadius: '100px',
              background: i === idx ? 'var(--sky)' : 'rgba(249,253,254,0.2)',
              border: 'none',
              padding: 0,
              cursor: 'var(--cursor-link)',
              transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
            }}
          />
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div>
      {/* HERO */}
      <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', padding: '120px 6% 80px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 30% 50%, rgba(16,161,219,0.08) 0%, transparent 60%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 0, right: 0, width: '45%', height: '100%', opacity: 0.4, pointerEvents: 'none', background: 'linear-gradient(135deg, transparent 0%, rgba(1,32,76,0.2) 100%)' }} />

        <div style={{ maxWidth: '700px', position: 'relative', zIndex: 1 }}>

          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(2.8rem, 6vw, 5rem)', letterSpacing: '-3px', lineHeight: 1.05, marginBottom: '24px', color: 'var(--white)' }}>
            We Don&apos;t Sell<br />Marketing.<br />
            We Build <span className="grad">Growth.</span>
          </h1>

          <p style={{ fontSize: '1rem', lineHeight: 1.7, color: 'var(--text-muted)', maxWidth: '520px', fontWeight: 300, marginBottom: '36px' }}>
            Most agencies focus on posting. We focus on results. Every strategy is built around your business, your audience, and your goals — never a template.
          </p>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '48px' }}>
            <a href={process.env.NEXT_PUBLIC_BOOKING_URL} target="_blank" rel="noopener" className="btn-primary" style={{ fontSize: '0.95rem', padding: '14px 32px' }}>Book a Free Strategy Call</a>
            <Link href="/services" className="btn-secondary" style={{ fontSize: '0.95rem', padding: '14px 32px' }}>Explore Services</Link>
          </div>

          {/* Hero facts — specific, verifiable things buyers care about.
              Dropped the 4-counter vanity row (100% Custom, 9+ Services, etc.)
              — those read as AI-slop filler stats. */}
          <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'var(--white)', letterSpacing: '-1px' }}>
                <Counter target={22} suffix="+" />
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '2px' }}>Campaigns Delivered</div>
            </div>
            <div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'var(--white)', letterSpacing: '-1px' }}>
                Jun 2024
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '2px' }}>Agency Founded</div>
            </div>
            <div>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: 'var(--white)', letterSpacing: '-1px' }}>
                Lebanon
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '2px' }}>Where We Build</div>
            </div>
          </div>

          {/* LEBANON TRUST BAR — the three questions every LB SMB asks before paying */}
          <div style={{
            marginTop: '44px',
            padding: '18px 22px',
            background: 'rgba(16,161,219,0.04)',
            border: '1px solid rgba(16,161,219,0.18)',
            borderRadius: '14px',
            maxWidth: '560px',
          }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px 24px', marginBottom: '10px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'rgba(249,253,254,0.78)', fontWeight: 500 }}>
                <span style={{ color: 'var(--sky)', display: 'inline-flex' }}><Icon name="map-pin" size={14} /></span>
                Lebanese team
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'rgba(249,253,254,0.78)', fontWeight: 500 }}>
                <span style={{ color: 'var(--sky)', display: 'inline-flex' }}><Icon name="dollar" size={14} /></span>
                Whish &middot; OMT &middot; Cash USD
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'rgba(249,253,254,0.78)', fontWeight: 500 }}>
                <span style={{ color: 'var(--sky)', display: 'inline-flex' }}><Icon name="unlock" size={14} /></span>
                Month-to-month
              </div>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Fresh dollars only — no lollars, no long-term contracts, no bank transfer games.
            </div>
          </div>
        </div>
      </section>

      {/* HERO MARQUEE — BlueDge-style scrolling service strip. Infinite
          horizontal loop in CSS (see .marquee-track in globals.css), pauses
          on hover, respects prefers-reduced-motion. Sits between hero and
          stats band as a visual palate-cleanser. */}
      <section style={{ padding: '28px 0 32px', borderTop: '1px solid var(--glass-border)', borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.25)' }}>
        <Marquee
          direction="left"
          items={[
            'Meta Ads',
            'Google Ads',
            'Content',
            'Strategy',
            'Branding',
            'Websites',
            'WhatsApp',
            'Automation',
            'SEO',
          ]}
        />
      </section>

      {/* STATS BAND — MK7-style big-number row.
          Four verifiable facts. If we can't prove it, it doesn't go here.
          "18 months" updates every time the site builds if we calc it, but
          it's not going to drift enough mid-month to worry about. */}
      <section style={{ padding: '88px 6%', borderBottom: '1px solid var(--glass-border)' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px', maxWidth: '720px', margin: '0 auto 48px' }}>
          <h2 style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
            color: 'var(--white)',
            letterSpacing: '-1px',
            lineHeight: 1.15,
            marginBottom: '14px',
          }}>
            The numbers, not the <span className="grad">spin.</span>
          </h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: 1.7, fontWeight: 300 }}>
            What we&apos;ve shipped since launch. No inflated metrics, no &ldquo;10x growth&rdquo; promises — just the stuff a prospect can check.
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px', maxWidth: '1100px', margin: '0 auto' }} className="stats-grid">
          {[
            { num: '22+',  label: 'Campaigns Delivered', sub: 'Across 9 services' },
            { num: '18',   label: 'Months Running',       sub: 'Founded June 2024' },
            { num: '100%', label: 'Lebanon-Focused',      sub: 'Built here, for here' },
            { num: '0',    label: 'Lollar Clauses',       sub: 'Fresh USD only' },
          ].map(s => (
            <div key={s.label} style={{
              textAlign: 'center',
              padding: '28px 20px',
              background: 'rgba(249,253,254,0.02)',
              border: '1px solid var(--glass-border)',
              borderRadius: '18px',
            }}>
              <div style={{
                fontFamily: 'Syne, sans-serif',
                fontWeight: 800,
                fontSize: 'clamp(2rem, 4.5vw, 3rem)',
                background: 'linear-gradient(135deg, var(--sky), var(--purple))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-1.5px',
                lineHeight: 1,
                marginBottom: '10px',
              }}>
                {s.num}
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--white)', marginBottom: '4px' }}>
                {s.label}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                {s.sub}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MEET THE FOUNDER — the person you'll actually work with */}
      <section style={{ padding: '100px 6%' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: '240px 1fr', gap: '48px', alignItems: 'center' }} className="founder-grid">
          {/* Founder photo */}
          <div style={{
            width: '240px',
            height: '240px',
            borderRadius: '28px',
            border: '1px solid rgba(16,161,219,0.3)',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(1,32,76,0.4)',
          }} className="founder-avatar">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/karim.jpg"
              alt="Karim, YallaGrow founder"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 20%',
                display: 'block',
              }}
            />
            {/* Subtle brand tint overlay */}
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(135deg, rgba(16,161,219,0.08), transparent 50%)',
              pointerEvents: 'none',
            }} />
          </div>

          {/* Bio */}
          <div>
            <span className="eyebrow" style={{ marginBottom: '12px' }}>Who you&apos;re actually working with</span>
            <h2 style={{
              fontFamily: 'Syne, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
              color: 'var(--white)',
              letterSpacing: '-1px',
              lineHeight: 1.1,
              margin: '14px 0 20px',
            }}>
              Hi, I&apos;m Karim.<br />
              <span className="grad">I run YallaGrow.</span>
            </h2>
            <p style={{ fontSize: '1rem', color: 'rgba(249,253,254,0.72)', lineHeight: 1.75, fontWeight: 300, marginBottom: '20px' }}>
              I started YallaGrow in June 2024 while studying at Sagesse University — so I know exactly what it feels like to build a business on limited time and a tight budget. Every strategy call, every pitch, every important decision on your account goes through me. Not an account manager, not a sales rep.
            </p>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: 1.7, fontWeight: 300, marginBottom: '28px' }}>
              If we work together, you get my direct WhatsApp. If something isn&apos;t working, I&apos;m the one who fixes it. That&apos;s the whole promise.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <a href="https://wa.me/96176302159" target="_blank" rel="noopener" className="btn-primary" style={{ fontSize: '0.88rem' }}>
                WhatsApp me directly →
              </a>
              <Link href="/about" className="btn-secondary" style={{ fontSize: '0.88rem' }}>More about the team</Link>
            </div>
          </div>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section style={{ padding: '100px 6%', background: 'rgba(0,0,0,0.15)' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 className="section-title" style={{ margin: '0 auto 12px' }}>How We Think About Growth</h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>Four truths that guide every decision we make.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', maxWidth: '1200px', margin: '0 auto' }} className="phil-grid">
          {PHILOSOPHY.map(p => (
            <div key={p.title} style={{ background: 'rgba(249,253,254,0.02)', border: '1px solid var(--glass-border)', borderRadius: '18px', padding: '32px 24px', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(16,161,219,0.2)'; e.currentTarget.style.transform = 'translateY(-4px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--glass-border)'; e.currentTarget.style.transform = 'none' }}>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.15rem', color: 'var(--white)', marginBottom: '12px', letterSpacing: '-0.5px' }}>{p.title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.7, fontWeight: 300 }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section style={{ padding: '100px 6%' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 className="section-title" style={{ margin: '0 auto 12px' }}>Services That Move Businesses</h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>Full-spectrum marketing — from strategy to execution.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', maxWidth: '1200px', margin: '0 auto' }} className="svc-grid">
          {SERVICES_PREVIEW.map(s => (
            <div key={s.title} style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '18px', padding: '32px 28px', transition: 'all 0.3s', cursor: 'var(--cursor-link)', position: 'relative', overflow: 'hidden' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(16,161,219,0.25)'; e.currentTarget.style.transform = 'translateY(-4px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--glass-border)'; e.currentTarget.style.transform = 'none' }}>
              <div style={{ position: 'absolute', top: 0, right: 0, width: '60%', height: '60%', background: `radial-gradient(circle at top right, ${s.color}, transparent 70%)`, pointerEvents: 'none' }} />
              <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(16,161,219,0.08)', border: '1px solid rgba(16,161,219,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', position: 'relative', color: 'var(--sky)' }}>
                <Icon name={s.icon as any} size={26} />
              </div>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'var(--white)', marginBottom: '10px', position: 'relative' }}>{s.title}</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.65, fontWeight: 300, marginBottom: '16px', position: 'relative' }}>{s.desc}</p>
              <span style={{ fontSize: '0.75rem', color: 'var(--sky)', fontWeight: 600, position: 'relative' }}>{s.arrow}</span>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '44px' }}>
          <Link href="/services" className="btn-secondary">View All 9 Services →</Link>
        </div>
      </section>

      {/* BUILT IN LEBANON — MK7's "Built in Beirut. Working everywhere."
          slot. Expands the hero trust bar into a dedicated section so
          Lebanese-SMB buyers see their concerns addressed front and centre
          (fresh USD, local payment rails, Arabic, time zone, no contracts). */}
      <section style={{ padding: '100px 6%', background: 'rgba(0,0,0,0.2)', position: 'relative', overflow: 'hidden' }}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 50% at 30% 50%, rgba(16,161,219,0.08), transparent 60%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: '1100px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{
              fontFamily: 'Syne, sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(2rem, 4.5vw, 3rem)',
              color: 'var(--white)',
              letterSpacing: '-1.5px',
              lineHeight: 1.1,
              marginBottom: '14px',
            }}>
              Built in Lebanon. <span className="grad">For Lebanese businesses.</span>
            </h2>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: 1.7, fontWeight: 300, maxWidth: '620px', margin: '0 auto' }}>
              Every clause a Lebanese owner worries about before signing — we&apos;ve already thought about it.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px', maxWidth: '1000px', margin: '0 auto' }} className="lebanon-grid">
            {[
              { icon: 'dollar',  title: 'Fresh USD only',        desc: 'Whish Money, OMT, or cash USD at kickoff. No lollars, no bank transfers that never clear, no card fees.' },
              { icon: 'unlock',  title: 'Month-to-month',        desc: "Cancel with 10 days' notice. No yearlong contracts to lock you in through a bad quarter." },
              { icon: 'map-pin', title: 'Lebanese team',         desc: "Karim is in Lebanon, the operation runs from here. Kickoffs in person in the Saida/Beirut corridor when it helps." },
              { icon: 'phone',   title: 'Arabic + English',      desc: 'Every strategy call, every WhatsApp, every piece of copy — in whichever language you work in.' },
              { icon: 'target',  title: 'Local market knowledge', desc: "We've shipped campaigns to Lebanese buyers across Saida, Beirut, Metn, Keserwan, and the Gulf diaspora. No learning-curve markup." },
              { icon: 'star',    title: 'You own everything',     desc: 'Your Meta Business Portfolio, your ad account, your IG login. We get added as a partner. If we part ways, you keep every asset.' },
            ].map(f => (
              <div key={f.title} style={{
                padding: '26px 24px',
                background: 'var(--glass)',
                border: '1px solid var(--glass-border)',
                borderRadius: '16px',
                transition: 'all 0.3s',
              }}>
                <div style={{
                  width: '40px', height: '40px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, rgba(16,161,219,0.18), rgba(106,70,217,0.1))',
                  border: '1px solid rgba(16,161,219,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '14px',
                  color: 'var(--sky)',
                }}>
                  <Icon name={f.icon as 'dollar'} size={18} />
                </div>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'var(--white)', marginBottom: '8px', letterSpacing: '-0.3px' }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.65, fontWeight: 300 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CASE STUDIES — carousel of real client proof */}
      <section style={{ padding: '120px 6%', position: 'relative', overflow: 'hidden' }}>
        {/* Soft radial gradient background */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 20%, rgba(16,161,219,0.12) 0%, transparent 55%), radial-gradient(ellipse 60% 50% at 50% 80%, rgba(106,70,217,0.08) 0%, transparent 55%)', pointerEvents: 'none' }} />

        <div style={{ textAlign: 'center', marginBottom: '72px', position: 'relative', zIndex: 1 }}>
          <span className="eyebrow" style={{ marginBottom: '16px' }}>Proof</span>
          <h2 style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            fontSize: 'clamp(2rem, 5vw, 3.4rem)',
            color: 'var(--white)',
            letterSpacing: '-1.5px',
            lineHeight: 1.05,
            margin: '18px auto 20px',
            maxWidth: '720px',
          }}>
            Lebanese businesses.<br />
            <span className="grad">Grown from zero.</span>
          </h2>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: 1.7, fontWeight: 300, maxWidth: '560px', margin: '0 auto' }}>
            No &ldquo;10x growth&rdquo; promises. Named clients, actual timelines, numbers you can verify on Instagram right now.
          </p>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <CaseStudyCarousel />
        </div>

        {/* Current clients strip — honest "who's on the roster right now",
            separate from case studies so new signups don't need invented metrics. */}
        {CURRENT_CLIENTS.length > 0 && (
          <div style={{ position: 'relative', zIndex: 1, maxWidth: '920px', margin: '64px auto 0', padding: '0 16px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
              marginBottom: '20px',
              flexWrap: 'wrap',
            }}>
              <div style={{ height: '1px', flex: 1, maxWidth: '80px', background: 'linear-gradient(90deg, transparent, rgba(16,161,219,0.4))' }} />
              <span style={{
                fontSize: '0.64rem',
                fontWeight: 700,
                letterSpacing: '2.5px',
                textTransform: 'uppercase',
                color: 'var(--sky)',
              }}>
                Now Serving
              </span>
              <div style={{ height: '1px', flex: 1, maxWidth: '80px', background: 'linear-gradient(90deg, rgba(16,161,219,0.4), transparent)' }} />
            </div>

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '12px',
            }}>
              {CURRENT_CLIENTS.map(c => (
                <a
                  key={c.handle}
                  href={c.url}
                  target="_blank"
                  rel="noopener"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '14px 20px',
                    background: 'linear-gradient(140deg, rgba(249,253,254,0.05), rgba(249,253,254,0.01))',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: '1px solid rgba(16,161,219,0.18)',
                    borderRadius: '14px',
                    textDecoration: 'none',
                    transition: 'border-color 180ms ease, transform 180ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(16,161,219,0.45)'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(16,161,219,0.18)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(16,161,219,0.25), rgba(106,70,217,0.2))',
                    border: '1px solid rgba(16,161,219,0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'Syne, sans-serif',
                    fontWeight: 800,
                    fontSize: '1rem',
                    color: 'var(--white)',
                    flexShrink: 0,
                  }}>
                    {c.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
                  </div>
                  <div style={{ textAlign: 'left', minWidth: 0 }}>
                    <div style={{
                      fontFamily: 'Syne, sans-serif',
                      fontWeight: 700,
                      fontSize: '0.92rem',
                      color: 'var(--white)',
                      letterSpacing: '-0.3px',
                      lineHeight: 1.2,
                      marginBottom: '3px',
                    }}>
                      {c.name}
                      {c.nameAr && (
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500, marginLeft: '8px', fontSize: '0.78rem' }}>
                          {c.nameAr}
                        </span>
                      )}
                    </div>
                    <div style={{
                      fontSize: '0.66rem',
                      color: 'var(--text-dim)',
                      letterSpacing: '0.4px',
                      lineHeight: 1.4,
                    }}>
                      {c.industry} · <span style={{ color: 'var(--sky)' }}>{c.tag}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>

            <p style={{
              fontSize: '0.7rem',
              color: 'var(--text-dim)',
              textAlign: 'center',
              marginTop: '18px',
              fontWeight: 300,
              lineHeight: 1.5,
            }}>
              New clients on the roster. Results published in the case studies above once there&apos;s data worth showing.
            </p>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '48px', position: 'relative', zIndex: 1 }}>
          <a href={process.env.NEXT_PUBLIC_BOOKING_URL} target="_blank" rel="noopener" className="btn-primary" style={{ fontSize: '0.9rem' }}>
            Could your brand be next? Book a strategy call →
          </a>
        </div>
      </section>

      {/* MANIFESTO — scroll-scrubbed reveal, BlueDge pattern */}
      <ManifestoSection />

      {/* PROCESS */}
      <section style={{ padding: '100px 6%', background: 'rgba(0,0,0,0.15)' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 className="section-title" style={{ margin: '0 auto 12px' }}>Your Growth, Step by Step</h2>
          <p className="section-sub" style={{ margin: '0 auto' }}>A repeatable system — not a one-time event.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0', maxWidth: '1200px', margin: '0 auto', position: 'relative' }} className="proc-grid">
          <div style={{ position: 'absolute', top: '52px', left: '10%', right: '10%', height: '1px', background: 'linear-gradient(90deg, var(--sky), var(--purple))', opacity: 0.3 }} />
          {PROCESS.map(p => (
            <div key={p.num} style={{ textAlign: 'center', padding: '0 20px', position: 'relative', zIndex: 1 }}>
              <div style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--sky)', marginBottom: '12px' }}>{p.location}</div>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(1,32,76,0.9), rgba(16,161,219,0.1))', border: '1px solid rgba(16,161,219,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.1rem', color: 'var(--sky)' }}>{p.num}</div>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'var(--white)', marginBottom: '10px' }}>{p.title}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.65, fontWeight: 300 }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ — MK7-style, built from the objections Karim hears on real
          sales calls. Native <details>/<summary> so no JS, full keyboard
          nav for free, the browser handles open/close state. */}
      <section style={{ padding: '100px 6%' }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 className="section-title" style={{ margin: '0 auto 12px' }}>Questions we hear a lot.</h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>Straight answers — no &ldquo;depends on your needs&rdquo; fluff.</p>
          </div>
          <div>
            {FAQ.map((item, i) => (
              <details
                key={i}
                style={{
                  borderBottom: '1px solid var(--glass-border)',
                  padding: '4px 0',
                }}
              >
                <summary style={{
                  padding: '22px 0',
                  fontFamily: 'Syne, sans-serif',
                  fontWeight: 600,
                  fontSize: 'clamp(1rem, 2vw, 1.15rem)',
                  color: 'var(--white)',
                  letterSpacing: '-0.3px',
                  cursor: 'var(--cursor-link)',
                  listStyle: 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '24px',
                }}>
                  {item.q}
                  <span style={{
                    flexShrink: 0,
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    border: '1px solid rgba(16,161,219,0.3)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--sky)',
                    fontSize: '1rem',
                    fontWeight: 400,
                    transition: 'transform 0.2s ease',
                  }}>
                    +
                  </span>
                </summary>
                <p style={{
                  padding: '0 0 22px',
                  fontSize: '0.92rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.75,
                  fontWeight: 300,
                  maxWidth: '680px',
                }}>
                  {item.a}
                </p>
              </details>
            ))}
          </div>
          <p style={{
            textAlign: 'center',
            marginTop: '40px',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
          }}>
            Something we didn&apos;t answer?{' '}
            <a href="https://wa.me/96176302159" target="_blank" rel="noopener" style={{ color: 'var(--sky)', textDecoration: 'none' }}>
              WhatsApp Karim directly →
            </a>
          </p>
        </div>
      </section>

      {/* FIND YOUR PLAN CTA */}
      <section style={{ padding: '100px 6%', textAlign: 'center' }}>
        <span className="eyebrow" style={{ marginBottom: '12px' }}>Pricing</span>
        <h2 className="section-title" style={{ margin: '12px auto 16px' }}>Not Sure Which Plan<br />Is Right for You?</h2>
        <p className="section-sub" style={{ margin: '0 auto 36px' }}>Answer 6 quick questions and get a personalized plan recommendation in under 2 minutes.</p>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <Link href="/quiz" className="btn-primary" style={{ fontSize: '1rem', padding: '16px 40px' }}>Find My Growth Plan →</Link>
          <Link href="/packages" className="btn-secondary" style={{ fontSize: '0.82rem' }}>Or browse all packages</Link>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ padding: '0 6% 100px' }}>
        <div style={{ background: 'linear-gradient(135deg, rgba(1,32,76,0.5), rgba(106,70,217,0.15))', border: '1px solid rgba(16,161,219,0.2)', borderRadius: '28px', padding: '60px 40px', textAlign: 'center', maxWidth: '900px', margin: '0 auto' }}>
          <h2 className="section-title" style={{ marginBottom: '16px' }}>Ready to Build Something<br />People Remember?</h2>
          <p className="section-sub" style={{ margin: '0 auto 32px' }}>Let&apos;s build a marketing system that actually moves your business forward.</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <a href={process.env.NEXT_PUBLIC_BOOKING_URL} target="_blank" rel="noopener" className="btn-primary">Book a Free Call</a>
            <a href="https://wa.me/96176302159" target="_blank" rel="noopener" className="btn-secondary">WhatsApp Us</a>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        @media(max-width:1000px){
          /* Process steps: 5 → 3 per row on mid screens. Hide the connecting
             line since it no longer traces a single row. */
          .proc-grid{grid-template-columns:repeat(3,1fr)!important;row-gap:48px!important}
          .proc-grid > div[style*="absolute"]{display:none!important}
        }
        @media(max-width:900px){
          .phil-grid,.svc-grid,.testi-grid{grid-template-columns:1fr 1fr!important}
          .founder-grid{grid-template-columns:1fr!important;gap:28px!important;text-align:center}
          .founder-avatar{margin:0 auto}
        }
        @media(max-width:720px){
          /* Shrink side-card offsets so neighbors still peek on narrower screens */
          .case-stage{perspective:1200px!important}
          .case-arrow{width:44px!important;height:44px!important;left:0!important;right:0!important}
          .case-arrow:last-of-type{left:auto!important;right:0!important}
        }
        @media(max-width:600px){
          .phil-grid,.svc-grid,.proc-grid,.testi-grid,.stats-grid,.lebanon-grid{grid-template-columns:1fr!important}
          .case-metrics{grid-template-columns:repeat(3,1fr)!important;gap:10px!important}
          .founder-avatar{width:180px!important;height:180px!important}
        }
      `}</style>
    </div>
  )
}
