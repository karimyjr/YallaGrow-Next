// src/app/refund/page.tsx
// Refund policy. Named here so chargeback disputes and payment-processor
// (Whish / Stripe / PayPal) reviews can point to a public URL.
// Karim: review the specifics in each section and tighten if your real
// rules differ.
import RefundPage from '@/components/pages/RefundPage'
export default function Page() { return <RefundPage /> }
