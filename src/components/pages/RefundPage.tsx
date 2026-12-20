export default function RefundPage() {
  return (
    <div style={{ paddingTop: '80px', padding: '120px 6% 80px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '2.5rem', color: 'var(--white)', marginBottom: '8px' }}>Refund Policy</h1>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginBottom: '48px' }}>Last updated: December 2026</p>
      {[
        { title: 'Scope', body: "This policy covers payments for YallaGrow monthly subscription packages (Launch, Grow, Scale, Performance Partnership) and one-off engagements. It does not cover ad spend paid directly to Meta, Google, or TikTok — those sit with the ad platform and are governed by their refund rules." },
        { title: 'Before Kickoff', body: "If you change your mind after paying but before the kickoff call, you are entitled to a full refund minus payment-processor fees. Email info@yallagrow.net within 7 days of payment and we will process it." },
        { title: 'After Kickoff, Before First Deliverable', body: "Once the kickoff call has happened, we have already spent time building the plan. You can cancel and receive 50% of the first month back, pro-rata, if no posts, campaigns, or deliverables have gone live." },
        { title: 'After Work Has Started', body: "Once the first month's content is live or an ad campaign has launched, that month is non-refundable — the work is done. You can cancel for subsequent months with at least 10 days' notice before the next billing date and no further charges will apply." },
        { title: 'Ad Spend', body: "Ad spend you funded on your own Meta, Google, or TikTok ad account belongs to you and is never held by us. Unspent amounts stay in your ad account and you can pause or withdraw them directly through that platform's billing settings." },
        { title: 'Performance Partnership Refunds', body: "For revenue-share or performance-based tiers, refunds follow the terms in your signed engagement letter — those agreements supersede this page." },
        { title: 'How to Request a Refund', body: "Email info@yallagrow.net with the subject 'Refund Request' and your business name. We reply within 2 business days. Approved refunds are issued through the original payment method (Whish, OMT, card, or cash USD) within 10 business days." },
        { title: 'Chargebacks', body: "If something is wrong, talk to us first. A chargeback filed before contacting us may affect our ability to work together again." },
        { title: 'Contact', body: 'Questions about this policy: info@yallagrow.net or WhatsApp +961 76 302 159.' },
      ].map(s => (
        <div key={s.title} style={{ marginBottom: '40px' }}>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'var(--white)', marginBottom: '12px' }}>{s.title}</h2>
          <p style={{ fontSize: '0.85rem', lineHeight: 1.8, color: 'var(--text-muted)', fontWeight: 300 }}>{s.body}</p>
        </div>
      ))}
    </div>
  )
}
