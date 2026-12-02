// /api/affiliate/prospects — list every form submission on yallagrow.net
// that was attributed to this affiliate via the yg_ref cookie.
// Combines contact_submissions + package_submissions into one unified
// shape so the affiliate sees ALL prospects in one place.

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { getAffiliateFromSession } from '@/lib/affiliate-auth'

export async function GET(req: NextRequest) {
  const aff = await getAffiliateFromSession(req)
  if (!aff) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  // Pull both tables in parallel scoped to this affiliate's ref_code.
  const [contactRes, packageRes] = await Promise.all([
    supabaseAdmin
      .from('contact_submissions')
      .select('id, name, email, subject, message, prospect_stage, admin_notes, prospect_updated_at, created_at')
      .eq('ref_code', aff.ref_code)
      .order('created_at', { ascending: false }),
    supabaseAdmin
      .from('package_submissions')
      .select('id, name, email, whatsapp, estimated_monthly, prospect_stage, admin_notes, prospect_updated_at, created_at')
      .eq('ref_code', aff.ref_code)
      .order('created_at', { ascending: false }),
  ])

  if (contactRes.error || packageRes.error) {
    return NextResponse.json({ error: 'Could not load prospects.' }, { status: 500 })
  }

  // Normalize both into one shape.
  const contact = (contactRes.data || []).map(r => ({
    id: r.id,
    source: 'contact' as const,
    name: r.name,
    email: r.email,
    contact_info: null,
    intent: r.subject || 'Contact form',
    monthly_value: 0,
    stage: r.prospect_stage || 'new',
    admin_notes: r.admin_notes || null,
    created_at: r.created_at,
    stage_updated_at: r.prospect_updated_at,
    message_preview: (r.message || '').slice(0, 160),
  }))
  const pkg = (packageRes.data || []).map(r => ({
    id: r.id,
    source: 'package' as const,
    name: r.name,
    email: r.email,
    contact_info: r.whatsapp,
    intent: `Package request · $${r.estimated_monthly || 0}/mo`,
    monthly_value: Number(r.estimated_monthly) || 0,
    stage: r.prospect_stage || 'new',
    admin_notes: r.admin_notes || null,
    created_at: r.created_at,
    stage_updated_at: r.prospect_updated_at,
    message_preview: null as string | null,
  }))

  // Merge + sort newest first.
  const all = [...contact, ...pkg].sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return NextResponse.json({ prospects: all })
}
