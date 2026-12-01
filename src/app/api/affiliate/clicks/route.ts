// /api/affiliate/clicks — aggregated click stats for the current affiliate.
// Used by the dashboard to show a real funnel instead of hardcoded 0s.

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { getAffiliateFromSession } from '@/lib/affiliate-auth'

export async function GET(req: NextRequest) {
  const aff = await getAffiliateFromSession(req)
  if (!aff) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  // Pull the last 30 days of clicks for this code. Keeping the window
  // bounded means the query stays cheap even once the table grows.
  const since = new Date()
  since.setDate(since.getDate() - 30)

  const { data, error } = await supabaseAdmin
    .from('affiliate_clicks')
    .select('id, ip_hash, created_at')
    .eq('ref_code', aff.ref_code)
    .gte('created_at', since.toISOString())
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: 'Could not load clicks.' }, { status: 500 })

  const rows = data || []
  const uniqueIps = new Set(rows.map(r => r.ip_hash).filter(Boolean))

  // Count last 7d
  const sevenDaysAgo = Date.now() - 7 * 86400000
  const last7d = rows.filter(r => new Date(r.created_at).getTime() >= sevenDaysAgo).length

  return NextResponse.json({
    total30d: rows.length,
    unique30d: uniqueIps.size,
    total7d: last7d,
  })
}
