// Dedicated cookie policy — GDPR/ePrivacy requires a per-cookie disclosure,
// not just a one-liner in Privacy. Lists every cookie the site actually
// sets today. Add a row here whenever a new cookie is introduced.
export default function CookiePolicyPage() {
  const COOKIES = [
    { name: 'yg_cookie_consent', purpose: 'Remembers whether you accepted or declined non-essential cookies, so the banner only shows once.', type: 'Essential', duration: 'Until cleared', firstParty: true },
    { name: 'yg_aff_session', purpose: 'Keeps affiliates signed in to the affiliate dashboard after OTP login.', type: 'Essential', duration: '7 days', firstParty: true },
    { name: 'yg_ref', purpose: 'Tracks which affiliate referred a new visitor so commission attribution is correct.', type: 'Essential (attribution)', duration: '60 days', firstParty: true },
    { name: '_ga, _ga_HYJM165KQK', purpose: 'Google Analytics — anonymized page views and traffic patterns. Only set after you click Accept on the cookie banner.', type: 'Analytics (consent-gated)', duration: 'Up to 2 years', firstParty: false },
  ]

  return (
    <div style={{ paddingTop: '80px', padding: '120px 6% 80px', maxWidth: '900px', margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '2.5rem', color: 'var(--white)', marginBottom: '8px' }}>Cookie Policy</h1>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '32px' }}>Last updated: December 2026</p>

      <div style={{ marginBottom: '36px' }}>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.8, color: 'var(--text-muted)', fontWeight: 300, marginBottom: '12px' }}>
          Cookies are small text files a website stores in your browser. We use them for two things: to keep the site working (essential cookies) and, with your permission, to understand which pages work (analytics). We do not sell cookie data or use it for behavioural ad targeting.
        </p>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.8, color: 'var(--text-muted)', fontWeight: 300 }}>
          You choose analytics on first visit through the banner. You can change your choice any time by clearing the <code style={{ background: 'rgba(16,161,219,0.1)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.85em' }}>yg_cookie_consent</code> cookie in your browser, or by using your browser&apos;s site-data settings to clear YallaGrow.net.
        </p>
      </div>

      <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '1.25rem', color: 'var(--white)', marginBottom: '16px' }}>Cookies We Set</h2>

      <div style={{ overflowX: 'auto', marginBottom: '48px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(16,161,219,0.3)' }}>
              <th style={{ padding: '12px 10px', textAlign: 'left', color: 'var(--sky)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Name</th>
              <th style={{ padding: '12px 10px', textAlign: 'left', color: 'var(--sky)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Purpose</th>
              <th style={{ padding: '12px 10px', textAlign: 'left', color: 'var(--sky)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Type</th>
              <th style={{ padding: '12px 10px', textAlign: 'left', color: 'var(--sky)', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Duration</th>
            </tr>
          </thead>
          <tbody>
            {COOKIES.map(c => (
              <tr key={c.name} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <td style={{ padding: '14px 10px', color: 'var(--white)', fontFamily: 'monospace', fontSize: '0.78rem', verticalAlign: 'top' }}>{c.name}</td>
                <td style={{ padding: '14px 10px', color: 'var(--text-muted)', lineHeight: 1.6, verticalAlign: 'top' }}>{c.purpose}</td>
                <td style={{ padding: '14px 10px', color: 'var(--text-muted)', verticalAlign: 'top' }}>{c.type}</td>
                <td style={{ padding: '14px 10px', color: 'var(--text-muted)', verticalAlign: 'top' }}>{c.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {[
        { title: 'Third Parties', body: 'Google Analytics is the only third-party service that sets a cookie, and only after you accept. IP anonymization is on — Google receives a truncated IP, not your full one. See Google\'s privacy policy at policies.google.com/privacy for what Google does with analytics data.' },
        { title: 'Your Choices', body: 'Decline on the banner: we never load Google Analytics for you. Accept: you can change your mind later by clearing the yg_cookie_consent cookie — the banner reappears on the next visit.' },
        { title: 'Contact', body: 'Questions about cookies: info@yallagrow.net.' },
      ].map(s => (
        <div key={s.title} style={{ marginBottom: '32px' }}>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'var(--white)', marginBottom: '12px' }}>{s.title}</h2>
          <p style={{ fontSize: '0.85rem', lineHeight: 1.8, color: 'var(--text-muted)', fontWeight: 300 }}>{s.body}</p>
        </div>
      ))}
    </div>
  )
}
