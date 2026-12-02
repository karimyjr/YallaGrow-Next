// Email sending via Resend. Server-only.
// Set RESEND_API_KEY in Vercel env vars. If unset, we log to console
// in dev so the flow still works locally without a real send.

import { Resend } from 'resend'

const RESEND_API_KEY = process.env.RESEND_API_KEY
const FROM = process.env.EMAIL_FROM || 'YallaGrow <info@yallagrow.net>'

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null

interface SendResult {
  ok: boolean
  error?: string
}

export async function sendOtpEmail(to: string, code: string): Promise<SendResult> {
  const subject = `${code} — your YallaGrow login code`
  const html = otpEmailHtml(code)
  const text = otpEmailText(code)

  // Dev fallback: log the code so the local flow works without API key
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY not set — would have sent OTP ${code} to ${to}`)
    return { ok: true }
  }

  try {
    const { error } = await resend.emails.send({ from: FROM, to, subject, html, text })
    if (error) {
      console.error('[email] Resend returned error:', error)
      return { ok: false, error: error.message || 'Email send failed' }
    }
    return { ok: true }
  } catch (err) {
    console.error('[email] Resend threw:', err)
    return { ok: false, error: (err as Error).message || 'Email send failed' }
  }
}

function otpEmailText(code: string): string {
  return [
    `Your YallaGrow login code:`,
    ``,
    `   ${code}`,
    ``,
    `Enter this in the dashboard to sign in.`,
    `This code expires in 10 minutes and can only be used once.`,
    ``,
    `If you didn't request this, you can ignore this email.`,
    ``,
    `— YallaGrow`,
  ].join('\n')
}

function otpEmailHtml(code: string): string {
  return `<!doctype html>
<html>
<body style="margin:0;padding:0;background:#f5f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fa;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.06);">
          <tr>
            <td style="padding:28px 32px 20px 32px;border-bottom:1px solid #eef1f4;">
              <div style="font-family:'Syne','Helvetica Neue',Arial,sans-serif;font-weight:800;font-size:20px;color:#0b1220;letter-spacing:-0.5px;">
                Yalla<span style="color:#10a1db;font-style:normal;">Grow</span>
              </div>
              <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#10a1db;margin-top:14px;">
                Affiliate login code
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <p style="margin:0 0 20px 0;font-size:15px;line-height:1.5;color:#334155;">
                Enter this code in the login screen to sign in to your affiliate dashboard:
              </p>
              <div style="text-align:center;padding:20px 0;">
                <div style="display:inline-block;padding:16px 28px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;font-family:'SF Mono','Menlo',monospace;font-weight:700;font-size:38px;letter-spacing:12px;color:#0b1220;">
                  ${code}
                </div>
              </div>
              <p style="margin:20px 0 0 0;font-size:13px;line-height:1.5;color:#64748b;">
                This code expires in <strong>10 minutes</strong> and can only be used once.<br>
                If you didn't request this login, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px 24px 32px;border-top:1px solid #eef1f4;">
              <p style="margin:0;font-size:11px;color:#94a3b8;line-height:1.5;">
                YallaGrow · Lebanon · <a href="https://yallagrow.net" style="color:#10a1db;text-decoration:none;">yallagrow.net</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

/* ──────────────────────────── Transactional emails ────────────────────────────
   All senders use the same send() wrapper + the shared wrappedHtml() layout
   so every message looks the same across welcome / approval / meeting flows.
   Each returns {ok, error} like sendOtpEmail — callers log but don't fail the
   user's primary action on email failure. */

async function send(to: string, subject: string, html: string, text: string, replyTo?: string): Promise<SendResult> {
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY not set — would have sent "${subject}" to ${to}`)
    return { ok: true }
  }
  try {
    const { error } = await resend.emails.send({
      from: FROM, to, subject, html, text,
      ...(replyTo ? { replyTo } : {}),
    })
    if (error) {
      console.error('[email] Resend returned error:', error)
      return { ok: false, error: error.message || 'Email send failed' }
    }
    return { ok: true }
  } catch (err) {
    console.error('[email] Resend threw:', err)
    return { ok: false, error: (err as Error).message || 'Email send failed' }
  }
}

/** Shared layout wrapper. Keeps every email visually consistent and
 *  branded. `preheader` is the one-liner inbox-preview text. */
function wrappedHtml({ eyebrow, title, body, cta, preheader }: {
  eyebrow: string
  title: string
  /** HTML body — safe to include <p>, <ul>, inline <a>. */
  body: string
  cta?: { label: string; url: string }
  preheader?: string
}): string {
  return `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f5f7fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  ${preheader ? `<div style="display:none;opacity:0;visibility:hidden;max-height:0;max-width:0;overflow:hidden;">${preheader}</div>` : ''}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fa;padding:40px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.06);">
        <tr><td style="padding:28px 32px 18px 32px;border-bottom:1px solid #eef1f4;">
          <div style="font-family:'Syne','Helvetica Neue',Arial,sans-serif;font-weight:800;font-size:20px;color:#0b1220;letter-spacing:-0.5px;">
            Yalla<span style="color:#10a1db;">Grow</span>
          </div>
          <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#10a1db;margin-top:12px;">${eyebrow}</div>
        </td></tr>
        <tr><td style="padding:26px 32px 20px 32px;">
          <h1 style="margin:0 0 14px 0;font-family:'Syne','Helvetica Neue',Arial,sans-serif;font-weight:800;font-size:22px;line-height:1.25;letter-spacing:-0.5px;color:#0b1220;">${title}</h1>
          <div style="font-size:15px;line-height:1.6;color:#334155;">${body}</div>
          ${cta ? `<div style="text-align:center;margin:28px 0 8px 0;">
            <a href="${cta.url}" style="display:inline-block;padding:13px 26px;background:#10a1db;color:#ffffff;text-decoration:none;border-radius:11px;font-weight:700;font-size:14px;letter-spacing:0.2px;">${cta.label}</a>
          </div>` : ''}
        </td></tr>
        <tr><td style="padding:14px 32px 24px 32px;border-top:1px solid #eef1f4;">
          <p style="margin:0;font-size:11px;color:#94a3b8;line-height:1.6;">
            YallaGrow · Lebanon · <a href="https://yallagrow.net" style="color:#10a1db;text-decoration:none;">yallagrow.net</a> ·
            WhatsApp <a href="https://wa.me/96176302159" style="color:#10a1db;text-decoration:none;">+961 76 302 159</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

/* ────────────── Affiliate lifecycle ────────────── */

/** Sent the moment someone submits the affiliate application form. */
export async function sendAffiliateApplicationReceived(to: string, name: string): Promise<SendResult> {
  const first = (name || '').split(' ')[0] || 'there'
  const subject = 'Your YallaGrow affiliate application — received'
  const body = `
    <p style="margin:0 0 14px;">Hey ${esc(first)}, thanks for applying to the YallaGrow affiliate program.</p>
    <p style="margin:0 0 14px;">Karim reviews every application personally — <strong>usually within 48 hours</strong>. You'll get another email at this address the moment it's approved (or if there's a question).</p>
    <p style="margin:0 0 14px;"><strong>In the meantime:</strong> don't try to log in yet. Your dashboard will show "under review" until approval goes through. Once it's approved you'll get a welcome email with the exact next steps — how to grab your referral link, where to find the playbook, how to track leads.</p>
    <p style="margin:0;">Questions? Just reply to this email, or WhatsApp +961 76 302 159.</p>`
  const text = `Hey ${first},

Thanks for applying to the YallaGrow affiliate program.

Karim reviews every application personally — usually within 48 hours. You'll get another email at this address the moment it's approved.

In the meantime: don't try to log in yet. Your dashboard will show "under review" until approval. Once approved, you'll get a welcome email with next steps.

Questions? Reply to this email or WhatsApp +961 76 302 159.

— YallaGrow`
  const html = wrappedHtml({
    eyebrow: 'Application received',
    title: 'We got your application.',
    body,
    preheader: `Hey ${first}, we got your application. Review usually within 48h.`,
  })
  return send(to, subject, html, text, 'info@yallagrow.net')
}

/** Sent when Karim moves an affiliate's status from pending → approved. */
export async function sendAffiliateApprovedEmail(
  to: string,
  name: string,
  refCode: string,
): Promise<SendResult> {
  const first = (name || '').split(' ')[0] || 'there'
  const siteUrl = process.env.SITE_URL || 'https://yallagrow.net'
  const dashboardUrl = `${siteUrl}/affiliate/dashboard`
  const refLink = `${siteUrl}/r/${refCode}`
  const subject = `You're approved — welcome to YallaGrow affiliates, ${first}`
  const body = `
    <p style="margin:0 0 14px;">You're in. Welcome to the YallaGrow affiliate program.</p>
    <p style="margin:0 0 14px;"><strong>Your referral link:</strong><br>
      <span style="display:inline-block;margin-top:6px;padding:8px 12px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;font-family:'SF Mono','Menlo',monospace;font-size:13px;color:#0b1220;word-break:break-all;">${refLink}</span></p>
    <p style="margin:0 0 14px;">Share that link with Lebanese small businesses. When they buy any YallaGrow package through it, you earn commission — logged automatically to your dashboard.</p>
    <p style="margin:0 0 14px;"><strong>First 15 minutes of your dashboard:</strong></p>
    <ol style="margin:0 0 14px;padding-left:22px;color:#334155;font-size:15px;line-height:1.7;">
      <li>Hit "Copy your link" on the overview.</li>
      <li>Open <strong>The playbook</strong> in the sidebar. The whole Lebanese cold-outreach system is there — scripts, lead sources, objections, timing.</li>
      <li>Add your first 3 leads to <strong>Leads</strong> (someone from your uni, a cousin's business, a shop on your street). Start there before you go cold.</li>
    </ol>
    <p style="margin:0;">Questions along the way: reply here or WhatsApp +961 76 302 159.</p>`
  const text = `Hey ${first},

You're in. Welcome to the YallaGrow affiliate program.

Your referral link: ${refLink}

Share it with Lebanese small businesses. When they buy any YallaGrow package through it, you earn commission.

First 15 minutes of your dashboard:
1. Hit "Copy your link" on the overview.
2. Open "The playbook" — the whole Lebanese cold-outreach system is there.
3. Add your first 3 leads to the Leads tab.

Open your dashboard: ${dashboardUrl}

Questions: reply here or WhatsApp +961 76 302 159.

— YallaGrow`
  const html = wrappedHtml({
    eyebrow: 'You\'re approved',
    title: `Welcome aboard, ${esc(first)}.`,
    body,
    cta: { label: 'Open your dashboard →', url: dashboardUrl },
    preheader: `You're approved. Your referral link is ready. Here's your first 15 minutes.`,
  })
  return send(to, subject, html, text, 'info@yallagrow.net')
}

/* ────────────── Customer welcome ────────────── */

/** Sent to someone who filled the "Build a package" form on the site.
 *  Separate from the admin notification (that still goes to info@). */
export async function sendPackageRequestConfirmation(
  to: string,
  name: string,
  estimatedMonthly: number,
): Promise<SendResult> {
  const first = (name || '').split(' ')[0] || 'there'
  const subject = `Your YallaGrow package request — got it`
  const body = `
    <p style="margin:0 0 14px;">Hey ${esc(first)}, Karim here. Thanks for sending over your package request.</p>
    <p style="margin:0 0 14px;">I review every request personally and reply within <strong>24 hours</strong> on business days (Lebanon time). You'll hear back on this email, or I'll WhatsApp you if you left your number.</p>
    ${estimatedMonthly > 0 ? `<p style="margin:0 0 14px;"><strong>What you sent:</strong> an estimated <strong>$${estimatedMonthly}/month</strong> package. I'll confirm or tune that with you — the final number depends on a quick 15-min call.</p>` : ''}
    <p style="margin:0 0 14px;"><strong>What happens next:</strong></p>
    <ol style="margin:0 0 14px;padding-left:22px;color:#334155;font-size:15px;line-height:1.7;">
      <li>I review your submission (today or tomorrow morning).</li>
      <li>I reply with 1–2 questions + a 15-min discovery call offer.</li>
      <li>On the call, we lock the scope + price + start date.</li>
      <li>Work begins within 5 business days.</li>
    </ol>
    <p style="margin:0;">Questions before then: WhatsApp +961 76 302 159 — reach me directly.</p>`
  const text = `Hey ${first},

Karim here. Thanks for sending over your package request.

I review every request personally and reply within 24 hours on business days. You'll hear back on this email.

${estimatedMonthly > 0 ? `What you sent: an estimated $${estimatedMonthly}/month package. I'll confirm or tune that with you.\n\n` : ''}What happens next:
1. I review your submission (today or tomorrow morning).
2. I reply with 1-2 questions + a 15-min discovery call.
3. On the call, we lock the scope + price + start date.
4. Work begins within 5 business days.

Questions before then: WhatsApp +961 76 302 159.

— Karim`
  const html = wrappedHtml({
    eyebrow: 'Request received',
    title: 'We got your package request.',
    body,
    preheader: `Karim reviews every request personally — reply within 24h on business days.`,
  })
  return send(to, subject, html, text, 'info@yallagrow.net')
}

/** Sent to someone who filled the simple "Contact us" form. */
export async function sendContactConfirmation(
  to: string,
  name: string,
): Promise<SendResult> {
  const first = (name || '').split(' ')[0] || 'there'
  const subject = `Thanks for reaching out to YallaGrow`
  const body = `
    <p style="margin:0 0 14px;">Hey ${esc(first)}, got your message. Thanks for reaching out.</p>
    <p style="margin:0 0 14px;">Karim or someone from the team will reply within <strong>24 hours on business days</strong>. If it's urgent, WhatsApp <strong>+961 76 302 159</strong> is the fastest way to reach us.</p>
    <p style="margin:0;">— YallaGrow</p>`
  const text = `Hey ${first},

Got your message. Thanks for reaching out.

Karim or someone from the team will reply within 24h on business days. If it's urgent, WhatsApp +961 76 302 159.

— YallaGrow`
  const html = wrappedHtml({
    eyebrow: 'Message received',
    title: 'We got your message.',
    body,
    preheader: `Thanks — we'll reply within 24h on business days.`,
  })
  return send(to, subject, html, text, 'info@yallagrow.net')
}

/* ────────────── Meeting lifecycle ────────────── */

export interface MeetingDetails {
  to: string
  name: string
  meetingAt: Date | string  // ISO
  meetingUrl?: string
  timezone?: string  // display label e.g. "Asia/Beirut (UTC+2)"
}

function formatMeetingTime(d: Date, tz = 'Asia/Beirut'): string {
  try {
    return d.toLocaleString('en-GB', {
      timeZone: tz, weekday: 'short', day: 'numeric', month: 'short',
      hour: '2-digit', minute: '2-digit', hour12: false,
    }) + ' Beirut'
  } catch {
    return d.toISOString()
  }
}

/** Sent when the meeting is booked. */
export async function sendMeetingBookedEmail(m: MeetingDetails): Promise<SendResult> {
  const date = typeof m.meetingAt === 'string' ? new Date(m.meetingAt) : m.meetingAt
  const first = (m.name || '').split(' ')[0] || 'there'
  const whenStr = formatMeetingTime(date, m.timezone)
  const subject = `Your call with Karim — ${whenStr}`
  const bodyLines: string[] = [
    `<p style="margin:0 0 14px;">Hey ${esc(first)}, your call with Karim is booked for:</p>`,
    `<p style="margin:0 0 14px;text-align:center;padding:14px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;font-weight:700;color:#0b1220;font-size:17px;">${esc(whenStr)}</p>`,
  ]
  if (m.meetingUrl) {
    bodyLines.push(`<p style="margin:0 0 14px;">The call link will be in your calendar invite and in the reminders below. You'll also get it 30 minutes before the start.</p>`)
  } else {
    bodyLines.push(`<p style="margin:0 0 14px;">The call link will be sent 30 minutes before the start time — keep an eye on this inbox.</p>`)
  }
  bodyLines.push(`<p style="margin:0 0 14px;"><strong>We'll send you reminders:</strong> 1 week before, 1 day before, 30 min before, and at the start time with the link.</p>`)
  bodyLines.push(`<p style="margin:0;">Need to reschedule? Reply here or WhatsApp +961 76 302 159.</p>`)
  const text = `Hey ${first},

Your call with Karim is booked for: ${whenStr}

${m.meetingUrl ? `Meeting link: ${m.meetingUrl}\n\n` : 'The call link will be sent 30 minutes before the start time.\n\n'}We'll send you reminders: 1 week, 1 day, 30 min before, and at start with the link.

Need to reschedule? Reply here or WhatsApp +961 76 302 159.

— YallaGrow`
  const html = wrappedHtml({
    eyebrow: 'Meeting booked',
    title: 'See you then.',
    body: bodyLines.join(''),
    preheader: `Your call with Karim is on ${whenStr}. Reminders will follow.`,
    cta: m.meetingUrl ? { label: 'Add to calendar / view link', url: m.meetingUrl } : undefined,
  })
  return send(m.to, subject, html, text, 'info@yallagrow.net')
}

export type ReminderTiming = '1_week' | '1_day' | '30_min' | 'now'

/** Sent at each reminder window. The cron job fires these; see
 *  /api/cron/meeting-reminders. The "now" variant always includes the
 *  meeting link so the recipient can click straight in. */
export async function sendMeetingReminderEmail(m: MeetingDetails, timing: ReminderTiming): Promise<SendResult> {
  const date = typeof m.meetingAt === 'string' ? new Date(m.meetingAt) : m.meetingAt
  const first = (m.name || '').split(' ')[0] || 'there'
  const whenStr = formatMeetingTime(date, m.timezone)

  const timingCopy = {
    '1_week': { eyebrow: '1 week to go',    title: 'Your call with Karim is next week.',    inboxLine: `Call with Karim on ${whenStr} — in 1 week.` },
    '1_day':  { eyebrow: 'Tomorrow',         title: 'Your call with Karim is tomorrow.',     inboxLine: `Tomorrow: your call with Karim at ${whenStr}.` },
    '30_min': { eyebrow: 'Starting soon',    title: 'Your call with Karim starts in 30 min.', inboxLine: `Starts in 30 min. Link inside.` },
    'now':    { eyebrow: 'Starting now',     title: 'Your call with Karim is starting now.', inboxLine: `It's time — join the call.` },
  }[timing]

  const subject = {
    '1_week': `Reminder — call with Karim next week (${whenStr})`,
    '1_day':  `Tomorrow: your call with Karim (${whenStr})`,
    '30_min': `Starts in 30 min — your call with Karim`,
    'now':    `Starting now — your call with Karim`,
  }[timing]

  const showLink = timing === '30_min' || timing === 'now' || timing === '1_day'
  const bodyLines: string[] = [
    `<p style="margin:0 0 14px;">Hey ${esc(first)}, a quick reminder: your call with Karim is at</p>`,
    `<p style="margin:0 0 14px;text-align:center;padding:14px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;font-weight:700;color:#0b1220;font-size:17px;">${esc(whenStr)}</p>`,
  ]
  if (timing === '30_min' || timing === 'now') {
    bodyLines.push(`<p style="margin:0 0 14px;">${timing === 'now' ? 'Join now — Karim is waiting.' : 'Be ready in 30 minutes.'} If you can\'t make it, WhatsApp +961 76 302 159 ASAP so we can reschedule.</p>`)
  } else if (timing === '1_day') {
    bodyLines.push(`<p style="margin:0 0 14px;">Keep this on your calendar. If you can\'t make it anymore, reply now so Karim can reschedule.</p>`)
  } else {
    bodyLines.push(`<p style="margin:0 0 14px;">If anything comes up, reply here and we'll move it.</p>`)
  }
  if (showLink && m.meetingUrl) {
    bodyLines.push(`<p style="margin:0 0 14px;"><strong>Meeting link:</strong><br><a href="${m.meetingUrl}" style="color:#10a1db;word-break:break-all;">${esc(m.meetingUrl)}</a></p>`)
  }
  const text = `Hey ${first},

Reminder — your call with Karim is at ${whenStr}.

${showLink && m.meetingUrl ? `Meeting link: ${m.meetingUrl}\n\n` : ''}If anything comes up, WhatsApp +961 76 302 159 ASAP.

— YallaGrow`
  const html = wrappedHtml({
    eyebrow: timingCopy.eyebrow,
    title: timingCopy.title,
    body: bodyLines.join(''),
    preheader: timingCopy.inboxLine,
    cta: showLink && m.meetingUrl ? { label: 'Join the meeting →', url: m.meetingUrl } : undefined,
  })
  return send(m.to, subject, html, text, 'info@yallagrow.net')
}

/* ────────────── helpers ────────────── */

const HTML_ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
function esc(s: string): string { return String(s).replace(/[&<>"']/g, c => HTML_ESC[c]) }
