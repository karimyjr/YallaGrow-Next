// /api/affiliate/apply — real affiliate signup.
// Previously the AffiliatePage form did a direct supabase.from('affiliates')
// .insert from the client, which meant: (a) no welcome email, (b) no admin
// notification, (c) RLS was the only line of validation. This route adds
// proper server-side validation + sends two emails: a welcome to the
// applicant and a notification to info@yallagrow.net.

import { NextRequest, NextResponse } from 'next/server'
import { randomInt } from 'crypto'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { sendAffiliateApplicationReceived } from '@/lib/email'
import { esc, normalizeEmail, isValidEmail, isSafeAsciiEmail } from '@/lib/sanitize'
import { rateLimit, getClientIp, makeKey } from '@/lib/rate-limit'

const RESEND_API_KEY = process.env.RESEND_API_KEY
const TO_ADMIN = 'info@yallagrow.net'
const FROM_ADMIN = 'YallaGrow <info@yallagrow.net>'

interface ApplyBody {
  name?: unknown
  email?: unknown
  phone?: unknown
  country?: unknown
  audience_size?: unknown
  website?: unknown
  promotion_plan?: unknown
  ref_code?: unknown
  age_confirm?: unknown
}

export async function POST(req: NextRequest) {
  // Rate limit — no more than 3 signup attempts per IP per hour.
  const ip = getClientIp(req)
  const limit = rateLimit(makeKey(ip, 'affiliate-apply'), 3, 60 * 60 * 1000)
  if (!limit.success) {
    return NextResponse.json({
      error: 'Too many attempts. Wait an hour and try again.',
    }, { status: 429, headers: { 'Retry-After': String(Math.ceil((limit.resetAt - Date.now()) / 1000)) } })
  }

  let body: ApplyBody
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const name = String(body.name || '').trim()
  const email = normalizeEmail(String(body.email || ''))
  const phoneRaw = String(body.phone || '').trim()
  const phone = phoneRaw.slice(0, 40)
  const country = String(body.country || '').trim().slice(0, 100)
  const audience_size = String(body.audience_size || '').trim().slice(0, 50)
  const website = String(body.website || '').trim().slice(0, 500)
  const promotion_plan = String(body.promotion_plan || '').trim().slice(0, 2000)
  const ref_code = String(body.ref_code || '').trim().toUpperCase().slice(0, 40)

  // Required fields. Match the frontend validation 1:1 so error messages
  // line up if someone bypasses the form.
  if (!name) return NextResponse.json({ error: 'Name is required.' }, { status: 400 })
  if (!email || !isValidEmail(email) || !isSafeAsciiEmail(email)) {
    // Non-ASCII in the email means it's either genuinely international
    // (which Resend/most mail paths struggle with anyway) or a Unicode
    // homoglyph attack (ⲱallagrow.net vs wallagrow.net). Reject here;
    // we lose nothing real and gain protection against confusable
    // duplicate accounts.
    return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 })
  }
  const phoneDigits = phone.replace(/\D/g, '')
  if (phoneDigits.length < 7) return NextResponse.json({ error: 'Phone number is required (7+ digits).' }, { status: 400 })
  if (!country) return NextResponse.json({ error: 'Country is required.' }, { status: 400 })
  if (!audience_size) return NextResponse.json({ error: 'Audience size is required.' }, { status: 400 })
  if (!promotion_plan) return NextResponse.json({ error: 'Promotion plan is required.' }, { status: 400 })
  if (!ref_code || !/^[A-Z0-9]{2,40}$/.test(ref_code)) {
    return NextResponse.json({ error: 'A valid referral code is required.' }, { status: 400 })
  }
  // Age gate — affiliate payouts and tax reporting require the recipient
  // to be a legal adult. Server-side enforcement in case someone bypasses
  // the frontend checkbox.
  if (body.age_confirm !== true) {
    return NextResponse.json({ error: 'You must confirm you are 18 or older.' }, { status: 400 })
  }

  // If this email already applied, send them a friendly 200 instead of
  // leaking that detail or overwriting their row. The welcome email still
  // fires so if they missed the original confirmation they get it now.
  const { data: existing } = await supabaseAdmin
    .from('affiliates')
    .select('id, status')
    .ilike('email', email)
    .maybeSingle()

  if (existing) {
    // Fire the application-received mail again so the user has a receipt.
    sendAffiliateApplicationReceived(email, name).catch(err => console.error('[apply] resend confirm failed:', err))
    return NextResponse.json({ ok: true, alreadyApplied: true })
  }

  // Try to insert. If ref_code collides we try a tweaked version.
  let insertRefCode = ref_code
  let insertErr: unknown = null
  for (let attempt = 0; attempt < 3; attempt++) {
    const { error } = await supabaseAdmin.from('affiliates').insert({
      full_name: name,
      email,
      phone,
      country,
      audience_size,
      website: website || null,
      promotion_plan,
      ref_code: insertRefCode,
      status: 'pending',
    })
    if (!error) { insertErr = null; break }
    insertErr = error
    // Collision on unique(ref_code) — append a CSPRNG-generated suffix.
    // Math.random was predictable (V8's xorshift, seeded from time);
    // randomInt() goes through the OS CSPRNG. 46,656 combos for 3
    // base36 chars means collision after collision is still very rare.
    if (String(error.code) === '23505' || /duplicate|unique/i.test(String(error.message || ''))) {
      const suffix = randomInt(0, 46656).toString(36).padStart(3, '0').toUpperCase()
      insertRefCode = (ref_code + suffix).slice(0, 40)
      continue
    }
    break
  }
  if (insertErr) {
    console.error('[apply] insert failed:', insertErr)
    return NextResponse.json({ error: 'Could not submit your application. Try again or WhatsApp us.' }, { status: 500 })
  }

  // Fire welcome email to applicant. Don't block the HTTP response on it.
  sendAffiliateApplicationReceived(email, name).catch(err =>
    console.error('[apply] applicant welcome email failed:', err)
  )

  // Admin notification. Separate try/catch so a failure doesn't mask the
  // applicant-side success.
  if (RESEND_API_KEY) {
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM_ADMIN,
        to: TO_ADMIN,
        reply_to: email,
        subject: `New affiliate application: ${name}`,
        html: buildAdminEmail({ name, email, phone, country, audience_size, website, promotion_plan, ref_code: insertRefCode }),
      }),
    }).catch(err => console.error('[apply] admin notification failed:', err))
  }

  return NextResponse.json({ ok: true, ref_code: insertRefCode })
}

interface AdminEmailData {
  name: string
  email: string
  phone: string
  country: string
  audience_size: string
  website: string
  promotion_plan: string
  ref_code: string
}

function buildAdminEmail(d: AdminEmailData): string {
  // Every user-supplied field escaped before interpolation.
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#060c14;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:32px 20px;">
    <div style="text-align:center;margin-bottom:24px;">
      <h1 style="font-family:'Syne',Georgia,serif;font-weight:800;font-size:1.4rem;color:#fff;margin:0;letter-spacing:-0.5px;">
        Yalla<em style="color:#10a1db;font-style:normal;">Grow</em>
      </h1>
      <p style="color:rgba(249,253,254,0.5);font-size:0.75rem;margin:8px 0 0;letter-spacing:1.5px;text-transform:uppercase;">New Affiliate Application</p>
    </div>
    <div style="background:linear-gradient(135deg,rgba(1,32,76,0.4),rgba(16,161,219,0.06));border:1px solid rgba(16,161,219,0.2);border-radius:16px;padding:28px;margin-bottom:16px;">
      <table style="width:100%;color:rgba(249,253,254,0.75);font-size:0.9rem;">
        <tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);width:140px;">Name:</td><td><strong style="color:#fff;">${esc(d.name)}</strong></td></tr>
        <tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);">Email:</td><td><a href="mailto:${esc(d.email)}" style="color:#10a1db;text-decoration:none;">${esc(d.email)}</a></td></tr>
        <tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);">Phone:</td><td><a href="https://wa.me/${esc(d.phone.replace(/\D/g, ''))}" style="color:#10a1db;text-decoration:none;">${esc(d.phone)}</a></td></tr>
        <tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);">Country:</td><td>${esc(d.country)}</td></tr>
        <tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);">Audience:</td><td>${esc(d.audience_size)}</td></tr>
        <tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);">Links:</td><td>${esc(d.website)}</td></tr>
        <tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);">Ref code:</td><td><code style="color:#10a1db;font-family:'SF Mono',Menlo,monospace;">${esc(d.ref_code)}</code></td></tr>
      </table>
      <div style="margin-top:20px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.08);">
        <div style="color:#fff;font-size:0.95rem;font-weight:600;margin-bottom:8px;">Promotion plan</div>
        <div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.06);border-radius:8px;padding:12px 14px;color:rgba(249,253,254,0.85);font-size:0.85rem;line-height:1.7;white-space:pre-wrap;">${esc(d.promotion_plan)}</div>
      </div>
    </div>
    <div style="text-align:center;">
      <a href="https://yallagrow.net/admin" style="display:inline-block;background:#10a1db;color:#080f1a;padding:12px 24px;border-radius:10px;font-size:0.85rem;font-weight:700;text-decoration:none;">Review in Admin →</a>
    </div>
  </div>
</body></html>`
}
