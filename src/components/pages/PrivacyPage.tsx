export default function PrivacyPage() {
  return (
    <div style={{paddingTop:'80px',padding:'120px 6% 80px',maxWidth:'800px',margin:'0 auto'}}>
      <h1 style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'2.5rem',color:'var(--white)',marginBottom:'8px'}}>Privacy Policy</h1>
      <p style={{fontSize:'0.75rem',color:'var(--text-dim)',marginBottom:'48px'}}>Last updated: December 2026</p>
      {[
        {title:'Information We Collect',body:'We collect information you provide directly to us through our contact forms, application forms, and newsletter subscriptions. This includes your name, email address, phone number, and any other information you choose to provide.'},
        {title:'How We Use Your Information',body:'We use the information we collect to respond to your inquiries, provide our services, send marketing communications (with your consent), improve our website, and comply with legal obligations.'},
        {title:'Information Sharing',body:'We do not sell, trade, or rent your personal information to third parties. We may share your information with service providers who assist us in operating our website and conducting our business (currently: Supabase for database hosting, Resend for transactional email, Vercel for hosting, Google Analytics for site metrics — only when you accept cookies).'},
        {title:'Cookies',body:'We use essential cookies to keep the site working and, only with your consent, Google Analytics to understand what pages work. Full per-cookie detail at /cookies.'},
        {title:'Data Security',body:'We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. See our public security audit history for specifics on what we have hardened.'},
        {title:'Your Rights',body:'You have the right to access, correct, delete, or export your personal information, and to withdraw consent to marketing communications at any time.'},
        {title:'How to Request Deletion or Export',body:'Email info@yallagrow.net with the subject "Data Request" and specify whether you want (a) a copy of the personal data we hold about you, (b) deletion of your records, or (c) both. We respond within 30 days. Deletion covers contact submissions, package requests, newsletter subscription, and affiliate records tied to the email you contact us from. Where we are legally required to retain something (accounting records, chargeback evidence), we tell you what and for how long.'},
        {title:'Marketing Opt-Out',body:'Every newsletter email has a one-click unsubscribe link in the footer. Transactional emails (OTP codes, meeting reminders, purchase confirmations) do not carry an opt-out because they are tied to an active service — if you want those to stop too, request account deletion as above.'},
        {title:'Children',body:'YallaGrow services are directed at businesses and the adults who run them. The affiliate program is restricted to applicants aged 18 and over. We do not knowingly collect personal data from anyone under 18. If you believe a minor has provided personal data, email info@yallagrow.net and we will delete it.'},
        {title:'Contact Us',body:'Questions about this Privacy Policy: info@yallagrow.net or WhatsApp +961 76 302 159.'},
      ].map(s=>(
        <div key={s.title} style={{marginBottom:'40px'}}>
          <h2 style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'1.1rem',color:'var(--white)',marginBottom:'12px'}}>{s.title}</h2>
          <p style={{fontSize:'0.85rem',lineHeight:1.8,color:'var(--text-muted)',fontWeight:300}}>{s.body}</p>
        </div>
      ))}
    </div>
  )
}
