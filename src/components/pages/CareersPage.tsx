'use client'
// Hiring is paused — application form was removed, so `useState`,
// `Link`, and `useToast` imports are no longer referenced on this page.
// Restore them (and the form markup from git history) when reopening.
import { Icon } from '@/components/ui/Icons'

const CULTURE = [
  { icon: 'rocket', title: 'Move fast', desc: "No bureaucracy. You'll ship real work for real clients from day one." },
  { icon: 'target', title: 'Own your work', desc: 'We give you responsibility, not micromanagement. Results matter more than hours.' },
  { icon: 'chart-up', title: 'Grow with us', desc: "We're building something real. The earlier you join, the more you shape it." },
  { icon: 'handshake', title: 'Honest environment', desc: 'Direct feedback, transparent decisions, no corporate politics.' },
]

interface Job {
  title: string
  icon: string
  status: string
  statusColor: 'closed' | 'open'
  iconBg: string
  iconBorder: string
  locationIcon: string
  location: string
  type: string
  desc: string
  responsibilities: string[]
  requirements?: string[]
  closed?: boolean
}

const JOBS: Job[] = [
  {
    title: 'CEO / Founder',
    icon: 'user',
    status: 'Leadership — Not Open',
    statusColor: 'closed',
    iconBg: 'rgba(249,253,254,0.04)',
    iconBorder: 'var(--glass-border)',
    locationIcon: 'building',
    location: 'YallaGrow HQ',
    type: 'Full-time',
    desc: "Listed for transparency. This role is not open for applications — it exists to show you who's running the ship and how we think about leadership.",
    responsibilities: [
      'Strategy & direction',
      'Sales & client acquisition',
      'Business growth decisions',
      'Client relationships',
    ],
    closed: true,
  },
  {
    title: 'Designer / Content Creator',
    icon: 'palette',
    status: 'Open Position',
    statusColor: 'open',
    iconBg: 'rgba(16,161,219,0.08)',
    iconBorder: 'rgba(16,161,219,0.15)',
    locationIcon: 'map-pin',
    location: 'Lebanon / Remote',
    type: 'Full-time',
    desc: "We're looking for someone who can make brands look and feel premium. You'll work directly on client accounts — designing posts, building brand visuals, and producing short-form content that actually performs.",
    responsibilities: [
      'Create social media designs for client accounts',
      'Build brand visuals and identity assets',
      'Produce short-form content — Reels, TikTok visuals',
      'Maintain consistent visual identity across platforms',
    ],
    requirements: [
      'A strong creative eye — not just technical skills',
      'Comfortable with Canva, Photoshop, or similar',
      'You understand what performs on social media',
      'Portfolio or Instagram showing real work',
    ],
  },
  {
    title: 'Copywriter / Content Specialist',
    icon: 'pen',
    status: 'Open Position',
    statusColor: 'open',
    iconBg: 'rgba(106,70,217,0.08)',
    iconBorder: 'rgba(106,70,217,0.15)',
    locationIcon: 'map-pin',
    location: 'Lebanon / Remote',
    type: 'Full-time',
    desc: "We're looking for someone who can write — not just content, but words that make people stop, read, and act. You'll write captions, ad copy, and messaging for real clients across different industries.",
    responsibilities: [
      'Write captions and social media copy',
      'Create ad copy, hooks, and CTAs',
      'Support content strategy across accounts',
      'Sharpen client messaging for conversions',
    ],
    requirements: [
      'You write clean, direct, persuasive copy',
      'You understand marketing tone — not just grammar',
      'Bilingual (Arabic/English) is a strong plus',
      'Examples of past work or personal projects',
    ],
  },
  {
    title: 'Freelance Media Buyer',
    icon: 'chart-up',
    status: 'Open — Freelance / Part-time',
    statusColor: 'open',
    iconBg: 'rgba(37,135,197,0.08)',
    iconBorder: 'rgba(37,135,197,0.15)',
    locationIcon: 'map-pin',
    location: 'Remote',
    type: 'Part-time / Freelance',
    desc: "Freelance opportunity for someone who knows how to run Meta Ads and get results. You'll manage ad campaigns for our clients — targeting, budgets, optimization — and be judged purely on performance.",
    responsibilities: [
      'Set up and manage Meta Ads campaigns',
      'Optimize for performance and ROAS',
      'Handle targeting, creative testing, and budgets',
      'Report results clearly and improve every month',
    ],
    requirements: [
      'Proven experience running Meta Ads',
      'You think in data, not just dashboards',
      'Results you can point to — ROAS, CPL, CPA',
      'Organized, reliable, works without hand-holding',
    ],
  },
]

const APPLY_ITEMS = [
  { icon: 'folder', text: 'Portfolio or work samples' },
  { icon: 'link', text: 'Instagram / Behance / LinkedIn' },
  { icon: 'chat', text: "Which role you want & why you'd be a good fit" },
]

export default function CareersPage() {
  // "Apply →" buttons on each job card scroll to the applySection; that
  // section now shows a "closed for now" message instead of a form, so the
  // scroll still behaves correctly — user sees why they can't submit.
  const scrollToApply = () => document.getElementById('applySection')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div style={{ paddingTop: '80px' }}>
      <div style={{ padding: '80px 6% 60px', textAlign: 'center' }}>
        <span className="eyebrow" style={{ marginBottom: '12px' }}>Careers · Paused</span>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 'clamp(2.4rem,5vw,4rem)', letterSpacing: '-2px', lineHeight: 1.05, marginTop: '12px', color: 'var(--white)' }}>
          Roles We Hire For<br />at YallaGrow
        </h1>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '520px', margin: '20px auto 0', lineHeight: 1.7, fontWeight: 300 }}>
          Hiring is paused while we work through existing applications. The roles below stay listed so you know what we hire for — WhatsApp us if you want a heads-up when we reopen.
        </p>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0', marginTop: '32px', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '16px', padding: '18px 28px' }} className="careers-stats-bar">
          {[
            { n: 'Paused', l: 'Applications' },
            { n: 'Lebanon', l: 'Based / Remote' },
            { n: 'Small', l: 'Tight-knit team' },
          ].map((s, i, arr) => (
            <div key={s.l} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ textAlign: 'center', padding: '0 24px' }}>
                <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.1rem', color: 'var(--white)', lineHeight: 1.2 }}>{s.n}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: '2px' }}>{s.l}</div>
              </div>
              {i < arr.length - 1 && <div style={{ width: '1px', height: '36px', background: 'var(--glass-border)' }} />}
            </div>
          ))}
        </div>
      </div>

      <section style={{ padding: '40px 6% 80px', background: 'rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', maxWidth: '1100px', margin: '0 auto' }} className="culture-grid">
          {CULTURE.map(c => (
            <div key={c.title} style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '16px', padding: '24px', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(16,161,219,0.2)'; e.currentTarget.style.transform = 'translateY(-4px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--glass-border)'; e.currentTarget.style.transform = 'none' }}>
              <div style={{ color: 'var(--sky)', marginBottom: '14px' }}>
                <Icon name={c.icon as any} size={24} />
              </div>
              <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'var(--white)', marginBottom: '8px' }}>{c.title}</h4>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', lineHeight: 1.6, fontWeight: 300 }}>{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '80px 6%' }}>
        <div style={{ marginBottom: '48px', maxWidth: '1100px', margin: '0 auto 48px' }}>
          <span className="eyebrow" style={{ marginBottom: '12px' }}>Roles</span>
          <h2 className="section-title" style={{ marginTop: '12px' }}>Who We&apos;re Looking For</h2>
        </div>

        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {JOBS.map(j => (
            <div key={j.title} style={{
              background: 'rgba(249,253,254,0.02)',
              border: '1px solid var(--glass-border)',
              borderRadius: '20px',
              padding: '32px',
              opacity: j.closed ? 0.6 : 1,
              transition: 'all 0.3s',
            }}
              onMouseEnter={e => { if (!j.closed) { e.currentTarget.style.borderColor = 'rgba(16,161,219,0.15)' } }}
              onMouseLeave={e => { if (!j.closed) e.currentTarget.style.borderColor = 'var(--glass-border)' }}>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '18px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: j.iconBg, border: `1px solid ${j.iconBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--sky)' }}>
                  <Icon name={j.icon as any} size={22} />
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: j.statusColor === 'open' ? '#16db64' : 'var(--text-dim)', marginBottom: '6px' }}>
                    {j.status}
                  </div>
                  <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.2rem', color: 'var(--white)', marginBottom: '6px' }}>{j.title}</h3>
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Icon name={j.locationIcon as any} size={13} />
                      {j.location}
                    </span>
                    <span>{j.type}</span>
                  </div>
                </div>
                {!j.closed && (
                  <button onClick={scrollToApply} className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.82rem', flexShrink: 0 }}>Apply →</button>
                )}
              </div>

              <p style={{ fontSize: '0.88rem', color: 'rgba(249,253,254,0.65)', lineHeight: 1.7, fontWeight: 300, marginBottom: j.responsibilities ? '24px' : 0 }}>
                {j.desc}
              </p>

              {j.responsibilities && (
                <div style={{ display: 'grid', gridTemplateColumns: j.requirements ? '1fr 1fr' : '1fr', gap: '32px' }} className="job-cols">
                  <div>
                    <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--sky)', marginBottom: '12px' }}>
                      {j.requirements ? "What you'll do" : 'What this role covers'}
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {j.responsibilities.map(r => (
                        <li key={r} style={{ display: 'flex', gap: '10px', fontSize: '0.82rem', color: 'rgba(249,253,254,0.65)', lineHeight: 1.5, fontWeight: 300 }}>
                          <span style={{ color: 'var(--sky)', flexShrink: 0, fontWeight: 700 }}>→</span>{r}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {j.requirements && (
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--sky)', marginBottom: '12px' }}>
                        What we&apos;re looking for
                      </div>
                      <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {j.requirements.map(r => (
                          <li key={r} style={{ display: 'flex', gap: '10px', fontSize: '0.82rem', color: 'rgba(249,253,254,0.65)', lineHeight: 1.5, fontWeight: 300 }}>
                            <span style={{ color: '#16db64', flexShrink: 0, display: 'inline-flex' }}><Icon name="check" size={14} /></span>{r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section id="applySection" style={{ padding: '80px 6% 100px', background: 'rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', maxWidth: '1100px', margin: '0 auto', alignItems: 'start' }} className="apply-grid">
          <div>
            <span className="eyebrow" style={{ marginBottom: '12px' }}>Apply</span>
            <h2 className="section-title" style={{ marginTop: '12px', marginBottom: '16px' }}>Work With Us</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.75, fontWeight: 300, marginBottom: '32px' }}>
              No lengthy cover letters. No corporate forms. Just send your portfolio, past work, or a link to your Instagram / Behance — and tell us which role you&apos;re applying for.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {APPLY_ITEMS.map(i => (
                <div key={i.text} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '12px' }}>
                  <span style={{ color: 'var(--sky)', display: 'flex', alignItems: 'center' }}>
                    <Icon name={i.icon as any} size={18} />
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'rgba(249,253,254,0.75)' }}>{i.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Applications closed. Form intentionally removed — the right-column
              card now shows a closed-state message instead. When Karim wants to
              reopen hiring, restore the <form> block from git (commit before
              this one) and revert the API route's 403 early-return. */}
          <div style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', borderRadius: '20px', padding: '48px 32px', textAlign: 'center' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'rgba(249,253,254,0.04)',
              border: '1px solid var(--glass-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: 'var(--text-muted)',
            }}>
              <Icon name="lock" size={22} />
            </div>
            <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.4rem', color: 'var(--white)', marginBottom: '14px', letterSpacing: '-0.5px' }}>
              Applications are closed for now.
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.75, fontWeight: 300, marginBottom: '24px', maxWidth: '360px', marginLeft: 'auto', marginRight: 'auto' }}>
              We&apos;ve paused hiring while we work through the applications we already have. Roles stay listed here so you can see what we hire for — we&apos;ll reopen when there&apos;s a real seat to fill.
            </p>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', lineHeight: 1.7 }}>
              Want to know when we reopen?{' '}
              <a
                href="https://wa.me/96176302159"
                target="_blank"
                rel="noopener"
                style={{ color: 'var(--sky)', textDecoration: 'none' }}
              >
                WhatsApp Karim
              </a>{' '}
              and we&apos;ll give you a heads-up.
            </p>
          </div>
        </div>
      </section>

      <style>{`
        @media(max-width:900px){
          .culture-grid{grid-template-columns:1fr 1fr!important}
          .job-cols{grid-template-columns:1fr!important}
          .apply-grid{grid-template-columns:1fr!important}
        }
        @media(max-width:600px){
          .culture-grid{grid-template-columns:1fr!important}
          .careers-stats-bar{flex-direction:column!important;gap:8px!important}
        }
      `}</style>
    </div>
  )
}
