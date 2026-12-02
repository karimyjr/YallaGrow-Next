// src/app/api/submissions/contact/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { rateLimit, getClientIp, makeKey } from '@/lib/rate-limit'
import { esc, normalizeEmail, isValidEmail } from '@/lib/sanitize'
import { sendContactConfirmation } from '@/lib/email'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const RESEND_API_KEY = process.env.RESEND_API_KEY
const FROM_EMAIL = 'YallaGrow <info@yallagrow.net>'
const TO_EMAIL = 'info@yallagrow.net'

export async function POST(req: NextRequest) {
    const ip = getClientIp(req)
  const limit = rateLimit(makeKey(ip, 'submissions-contact'), 5, 10 * 60 * 1000)
  if (!limit.success) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((limit.resetAt - Date.now()) / 1000)) } }
    )
  }
  try {
    const raw = await req.json()
    const name = String(raw.name || '').trim()
    const email = normalizeEmail(raw.email)
    const subject = raw.subject ? String(raw.subject).trim() : null
    const message = String(raw.message || '').trim()

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Name, email, and message required' }, { status: 400 })
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 })
    }

    // Attribute to the referring affiliate if the visitor clicked a
    // /r/<CODE> link or landed via ?ref=<CODE> in the last 60 days.
    const refCode = (req.cookies.get('yg_ref')?.value || '').trim().toUpperCase() || null
    const safeRefCode = refCode && /^[A-Z0-9]{2,40}$/.test(refCode) ? refCode : null

    const { data: saved, error } = await supabase.from('contact_submissions').insert({
      name, email,
      subject,
      message,
      ref_code: safeRefCode,
    }).select().single()

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
    }

    if (RESEND_API_KEY) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: FROM_EMAIL,
            to: TO_EMAIL,
            reply_to: email,
            // Subject header is a plain-text field; email clients do not
            // render HTML in it, so we leave it unescaped here (but still
            // trimmed above). Body gets esc()'d in buildContactEmail.
            subject: `Contact Form: ${subject || 'New message'} — ${name}`,
            html: buildContactEmail({ name, email, subject: subject || undefined, message }, saved.id),
          }),
        })
      } catch (err) {
        console.error('Email failed:', err)
      }
    }

    // Customer-facing welcome — fire and forget.
    sendContactConfirmation(email, name).catch(err =>
      console.error('[contact] customer confirmation email failed:', err)
    )

    return NextResponse.json({ success: true, id: saved.id })
  } catch (err) {
    console.error('Route error:', err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

interface ContactEmailData {
  name: string
  email: string
  subject?: string
  message: string
}

function buildContactEmail(data: ContactEmailData, id: string): string {
  // Every user-supplied value is escaped before interpolation so a name
  // like `<a href="phish">...` can't inject a working link into the
  // admin inbox. `esc()` handles & < > " ' — keeps mailto: links intact
  // because we only interpolate inside attributes we control.
  const nameH = esc(data.name)
  const emailH = esc(data.email)
  const subjectH = esc(data.subject)
  const messageH = esc(data.message)
  const idH = esc(id)
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#060c14;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:32px 20px;">
    <div style="text-align:center;margin-bottom:24px;">
      <h1 style="font-family:'Syne',Georgia,serif;font-weight:800;font-size:1.4rem;color:#ffffff;margin:0;letter-spacing:-0.5px;">
        Yalla<em style="color:#10a1db;font-style:normal;">Grow</em>
      </h1>
      <p style="color:rgba(249,253,254,0.5);font-size:0.75rem;margin:8px 0 0;letter-spacing:1.5px;text-transform:uppercase;">New Contact Message</p>
    </div>

    <div style="background:linear-gradient(135deg,rgba(1,32,76,0.4),rgba(16,161,219,0.06));border:1px solid rgba(16,161,219,0.2);border-radius:16px;padding:28px;margin-bottom:16px;">
      <table style="width:100%;color:rgba(249,253,254,0.75);font-size:0.88rem;margin-bottom:20px;">
        <tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);width:120px;">From:</td><td><strong style="color:#ffffff;">${nameH}</strong></td></tr>
        <tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);">Email:</td><td><a href="mailto:${emailH}" style="color:#10a1db;text-decoration:none;">${emailH}</a></td></tr>
        ${data.subject ? `<tr><td style="padding:6px 0;color:rgba(249,253,254,0.5);">Subject:</td><td>${subjectH}</td></tr>` : ''}
      </table>

      <div style="color:#ffffff;font-size:0.95rem;font-weight:600;margin-bottom:12px;">Message</div>
      <div style="background:rgba(0,0,0,0.3);border:1px solid rgba(255,255,255,0.06);border-radius:8px;padding:14px 16px;color:rgba(249,253,254,0.85);font-size:0.9rem;line-height:1.7;white-space:pre-wrap;">${messageH}</div>
    </div>

    <div style="text-align:center;">
      <a href="mailto:${emailH}" style="display:inline-block;background:#10a1db;color:#080f1a;padding:12px 24px;border-radius:10px;font-size:0.85rem;font-weight:700;text-decoration:none;margin-right:8px;">Reply →</a>
      <a href="https://yallagrow.net/admin" style="display:inline-block;background:transparent;color:rgba(249,253,254,0.7);padding:12px 24px;border-radius:10px;font-size:0.85rem;font-weight:600;text-decoration:none;border:1px solid rgba(255,255,255,0.15);">View in Admin</a>
    </div>

    <div style="text-align:center;margin-top:20px;color:rgba(249,253,254,0.3);font-size:0.7rem;">Submission ID: ${idH}</div>
  </div>
</body>
</html>`.trim()
}
