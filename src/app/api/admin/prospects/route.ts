// /api/admin/prospects — admin-only prospect pipeline across BOTH
// submission tables. Combines contact + package submissions that have
// a ref_code (= came through an affiliate link), joined with the
// affiliate's name/code so Karim knows who to credit.
//
// Auth: same shared-secret header as other /api/admin/* routes.

import { NextRequest, NextResponse } from 'next/server'

// Opt out of all caching — admin pages must always see fresh data.
export const dynamic = 'force-dynamic'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { requireAdmin } from '@/lib/admin-auth'

export async function GET(req: NextRequest) {
  const unauth = requireAdmin(req)
  if (unauth) return unauth

  const [contactRes, packageRes, affs] = await Promise.all([
    supabaseAdmin
      .from('contact_submissions')
      .select('id, name, email, subject, message, ref_code, prospect_stage, admin_notes, prospect_updated_at, created_at')
      .not('ref_code', 'is', null)
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('package_submissions')
      .select('id, name, email, whatsapp, estimated_monthly, ref_code, prospect_stage, admin_notes, prospect_updated_at, created_at')
      .not('ref_code', 'is', null)
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('affiliates')
      .select('ref_code, full_name, email'),
  ])

  if (contactRes.error || packageRes.error || affs.error) {
    return NextResponse.json({ error: 'Load failed.' }, { status: 500 })
  }

  // Build ref_code → affiliate map once.
  const affMap = new Map<string, { name: string; email: string }>()
  for (const a of affs.data || []) {
    if (a.ref_code) affMap.set(a.ref_code, { name: a.full_name, email: a.email })
  }

  const contact = (contactRes.data || []).map(r => ({
    id: r.id,
    source: 'contact' as const,
    name: r.name,
    email: r.email,
    contact_info: null,
    intent: r.subject || 'Contact form',
    monthly_value: 0,
    ref_code: r.ref_code,
    affiliate_name: affMap.get(r.ref_code!)?.name || null,
    stage: r.prospect_stage || 'new',
    admin_notes: r.admin_notes || null,
    created_at: r.created_at,
    stage_updated_at: r.prospect_updated_at,
    message_preview: (r.message || '').slice(0, 300),
  }))
  const pkg = (packageRes.data || []).map(r => ({
    id: r.id,
    source: 'package' as const,
    name: r.name,
    email: r.email,
    contact_info: r.whatsapp,
    intent: `Package request · $${r.estimated_monthly || 0}/mo`,
    monthly_value: Number(r.estimated_monthly) || 0,
    ref_code: r.ref_code,
    affiliate_name: affMap.get(r.ref_code!)?.name || null,
    stage: r.prospect_stage || 'new',
    admin_notes: r.admin_notes || null,
    created_at: r.created_at,
    stage_updated_at: r.prospect_updated_at,
    message_preview: null as string | null,
  }))

  const all = [...contact, ...pkg].sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return NextResponse.json({ prospects: all })
}
