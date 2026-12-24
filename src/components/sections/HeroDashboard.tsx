// MK7-style "live dashboard" visual for the right side of the hero.
// Every number here is illustrative — the footer label says so explicitly
// so nobody reads it as a client result.

const SPARK = [12, 18, 15, 22, 19, 27, 24, 31, 29, 36, 33, 41]

function sparkPath(values: number[], w: number, h: number) {
  const max = Math.max(...values)
  const min = Math.min(...values)
  const stepX = w / (values.length - 1)
  return values
    .map((v, i) => {
      const x = i * stepX
      const y = h - ((v - min) / (max - min)) * (h - 6) - 3
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
}

const ROWS = [
  { label: 'Leads this week', value: '41', delta: '+12%' },
  { label: 'Cost per lead', value: '$2.80', delta: '−9%' },
  { label: 'Click-through rate', value: '2.4%', delta: '+0.3' },
]

const FEED = [
  { time: '09:42', text: 'New WhatsApp lead · Saida' },
  { time: '09:15', text: 'Ad set budget shifted +$5' },
  { time: '08:30', text: 'Reel scheduled · 7:00 PM' },
]

export default function HeroDashboard() {
  const W = 280
  const H = 64
  const line = sparkPath(SPARK, W, H)
  const area = `${line} L${W} ${H} L0 ${H} Z`

  return (
    <figure className="hero-dash" aria-label="Sample campaign dashboard with illustrative numbers">
      <div className="hero-dash-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="hero-dash-live" aria-hidden="true" />
          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--white)', letterSpacing: '0.3px' }}>Live</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Campaign overview</span>
        </div>
        <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)', fontVariantNumeric: 'tabular-nums' }}>Updated 09:42</span>
      </div>

      <div className="hero-dash-top">
        <div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Active Campaigns</div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '2.6rem', lineHeight: 1, color: 'var(--white)', letterSpacing: '-1px' }}>3</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>Meta · Google · WhatsApp</span>
          <span style={{ fontSize: '0.7rem', color: 'var(--sky)', fontWeight: 600 }}>All running</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" aria-hidden="true" style={{ display: 'block', marginBottom: '18px' }}>
        <defs>
          <linearGradient id="dash-stroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--sky)" />
            <stop offset="1" stopColor="var(--purple)" />
          </linearGradient>
          <linearGradient id="dash-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--sky)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--sky)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#dash-fill)" />
        <path className="hero-dash-line" d={line} fill="none" stroke="url(#dash-stroke)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
      </svg>

      <dl className="hero-dash-rows">
        {ROWS.map(r => (
          <div key={r.label} className="hero-dash-row">
            <dt style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{r.label}</dt>
            <dd style={{ display: 'flex', alignItems: 'baseline', gap: '10px', margin: 0 }}>
              <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'var(--white)', fontVariantNumeric: 'tabular-nums' }}>{r.value}</span>
              <span style={{ fontSize: '0.68rem', color: 'var(--sky)', fontWeight: 600, minWidth: '36px', textAlign: 'right' }}>{r.delta}</span>
            </dd>
          </div>
        ))}
      </dl>

      <ul className="hero-dash-feed">
        {FEED.map(f => (
          <li key={f.time} style={{ display: 'flex', gap: '12px', fontSize: '0.72rem', color: 'rgba(249,253,254,0.7)' }}>
            <time style={{ color: 'var(--text-dim)', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>{f.time}</time>
            <span>{f.text}</span>
          </li>
        ))}
      </ul>

      <figcaption style={{ fontSize: '0.64rem', color: 'var(--text-dim)', letterSpacing: '0.4px', paddingTop: '12px', borderTop: '1px solid var(--glass-border)' }}>
        Sample · Not client data
      </figcaption>
    </figure>
  )
}
