// Shared affiliate-session resolver. Used by every /api/affiliate route
// that reads or writes per-affiliate data (leads, activity, clicks).
// Pattern mirrors /api/affiliate/me-session but returns null instead of
// a NextResponse so callers can decide how to handle unauthenticated.

import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

const SESSION_COOKIE = 'yg_aff_session'

export interface AffiliateSession {
  id: string
  ref_code: string
  email: string
}

/** Resolve the current affiliate from the session cookie. Returns null
 *  when no cookie, bad cookie, expired session, or no affiliate found. */
export async function getAffiliateFromSession(req: NextRequest): Promise<AffiliateSession | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value
  if (!token) return null

  const { data: session } = await supabaseAdmin
    .from('affiliate_sessions')
    .select('affiliate_id, expires_at')
    .eq('token', token)
    .maybeSingle()
  if (!session) return null
  if (new Date(session.expires_at).getTime() < Date.now()) return null

  const { data: affiliate } = await supabaseAdmin
    .from('affiliates')
    .select('id, ref_code, email')
    .eq('id', session.affiliate_id)
    .maybeSingle()
  if (!affiliate) return null

  return { id: affiliate.id, ref_code: affiliate.ref_code, email: affiliate.email }
}
