// /r/[code] — the tracked redirect. Logs one click to affiliate_clicks
// then 302s the visitor to the home page with ?ref=<code> so the
// existing referral-attribution logic still fires on the landing page.
//
// Usage from affiliate scripts/dashboard: the referral link is now
// yallagrow.net/r/KARIMIXMK instead of yallagrow.net/?ref=KARIMIXMK.
// Both still work on the landing page, but /r/ gets us a click log.

import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code: rawCode } = await params
  const code = String(rawCode || '').trim().toUpperCase().slice(0, 40)
  if (!/^[A-Z0-9]{2,40}$/.test(code)) {
    // Silently redirect to home — don't leak that the code is malformed.
    const u = new URL('/', req.url)
    return NextResponse.redirect(u, { status: 302 })
  }

  // Confirm it's a real affiliate code before logging. Keeps bots who hit
  // /r/NOPE from inflating the table.
  const { data: aff } = await supabaseAdmin
    .from('affiliates')
    .select('id, ref_code, status')
    .eq('ref_code', code)
    .maybeSingle()

  if (aff && aff.status !== 'rejected') {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      ''
    const ipHash = ip ? createHash('sha256').update(ip + ':' + code).digest('hex').slice(0, 32) : null
    const userAgent = (req.headers.get('user-agent') || '').slice(0, 300)
    const referer = (req.headers.get('referer') || '').slice(0, 400)

    // Fire-and-forget; don't delay the redirect on log failure.
    supabaseAdmin
      .from('affiliate_clicks')
      .insert({ ref_code: code, ip_hash: ipHash, user_agent: userAgent, referer })
      .then(() => {}, err => console.error('[r/code] click log failed:', err))
  }

  // Build the destination URL — home page with ?ref=<code> so the
  // existing landing-page attribution logic keeps working.
  const dest = new URL('/', req.url)
  dest.searchParams.set('ref', code)
  const res = NextResponse.redirect(dest, { status: 302 })

  // Drop the yg_ref attribution cookie — this is what contact/package/
  // meeting form submissions read to credit the right affiliate. Only
  // set for real, non-rejected codes (checked above via `aff`). 60-day
  // TTL = plenty for most SMB sales cycles.
  if (aff && aff.status !== 'rejected') {
    res.cookies.set('yg_ref', code, {
      maxAge: 60 * 60 * 24 * 60,     // 60 days
      httpOnly: false,                // JS on the landing page may want to read it for analytics
      sameSite: 'lax',
      path: '/',
      secure: new URL(req.url).protocol === 'https:',
    })
  }
  return res
}
