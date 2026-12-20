// POST /api/affiliate/verify-otp
// Body: { email, code }
// - Looks up most recent unused, unexpired code for the email
// - Compares sha256 hashes
// - Max 5 wrong attempts per code (invalidates the code on attempt 5)
// - On success: creates affiliate_sessions row + sets HTTP-only cookie
//   good for 7 days

import { NextRequest, NextResponse } from 'next/server'
import { createHash, randomBytes } from 'crypto'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { isSafeAsciiEmail, normalizeEmail } from '@/lib/sanitize'

const MAX_ATTEMPTS = 5
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000 // 7 days
export const SESSION_COOKIE = 'yg_aff_session'

type VerifyResult =
  | { status: 'ok' }
  | { status: 'wrong'; remaining: number }
  | { status: 'no_code' | 'expired' | 'locked_out' }

export async function POST(req: NextRequest) {
  let body: { email?: string; code?: string }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const email = normalizeEmail(body.email)
  const code = String(body.code || '').trim()

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !isSafeAsciiEmail(email)) {
    return NextResponse.json({ error: 'A valid email is required.' }, { status: 400 })
  }
  if (!/^\d{4}$/.test(code)) {
    return NextResponse.json({ error: 'Enter the 4-digit code.' }, { status: 400 })
  }

  // Atomic verify + consume. Runs inside a single Postgres transaction with
  // FOR UPDATE row lock so parallel calls can't both pass the attempts-ceiling
  // check before either writes. See supabase/affiliate-otp-atomic-verify.sql.
  const codeHash = sha256(code)
  const { data: rpcData, error: rpcErr } = await supabaseAdmin.rpc('verify_and_consume_otp', {
    p_email: email,
    p_code_hash: codeHash,
    p_max_attempts: MAX_ATTEMPTS,
  })

  if (rpcErr) {
    console.error('[verify-otp] rpc failed:', rpcErr)
    return NextResponse.json({ error: 'Could not verify code.' }, { status: 500 })
  }

  const result = rpcData as VerifyResult | null
  if (!result) {
    return NextResponse.json({ error: 'Could not verify code.' }, { status: 500 })
  }

  switch (result.status) {
    case 'no_code':
      return NextResponse.json({ error: 'No active code. Request a new one.' }, { status: 400 })
    case 'expired':
      return NextResponse.json({ error: 'Code expired. Request a new one.' }, { status: 400 })
    case 'locked_out':
      return NextResponse.json({ error: 'Too many wrong attempts. Request a new code.' }, { status: 429 })
    case 'wrong': {
      const remaining = Math.max(0, result.remaining)
      if (remaining <= 0) {
        return NextResponse.json({ error: 'Too many wrong attempts. Request a new code.' }, { status: 429 })
      }
      return NextResponse.json({ error: `Wrong code. ${remaining} attempt${remaining === 1 ? '' : 's'} left.` }, { status: 400 })
    }
    case 'ok':
      // fall through to session creation
      break
    default:
      return NextResponse.json({ error: 'Could not verify code.' }, { status: 500 })
  }

  // Find the affiliate
  const { data: affiliate } = await supabaseAdmin
    .from('affiliates')
    .select('id, status')
    .ilike('email', email)
    .maybeSingle()
  if (!affiliate) {
    return NextResponse.json({ error: 'No affiliate account found for this email.' }, { status: 404 })
  }
  // Same gating as send-otp. If someone got here anyway (race condition,
  // code in flight when status flipped), block them.
  const normalizedStatus = String(affiliate.status || '').toLowerCase()
  if (normalizedStatus === 'pending') {
    return NextResponse.json({
      error: 'Your application is still under review. We\'ll email you within 48 hours of your signup.',
    }, { status: 403 })
  }
  if (normalizedStatus !== 'approved' && normalizedStatus !== 'active') {
    return NextResponse.json({ error: 'This account is not active.' }, { status: 403 })
  }

  // Create session
  const token = randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString()
  const { error: sessErr } = await supabaseAdmin.from('affiliate_sessions').insert({
    token,
    affiliate_id: affiliate.id,
    email,
    expires_at: expiresAt,
  })
  if (sessErr) {
    console.error('[verify-otp] session insert failed:', sessErr)
    return NextResponse.json({ error: 'Could not start session.' }, { status: 500 })
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000, // seconds
  })
  return res
}

function sha256(s: string): string {
  return createHash('sha256').update(s).digest('hex')
}
