// /api/affiliate/leads/[id] — update + delete
// PATCH  → partial update (stage, notes, channel, next_followup_at, …)
// DELETE → remove the lead

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { getAffiliateFromSession } from '@/lib/affiliate-auth'

const VALID_STAGES = ['cold', 'warmed', 'contacted', 'replied', 'meeting', 'signed', 'lost'] as const
const VALID_CHANNELS = ['whatsapp', 'instagram', 'face', 'phone', 'email', 'other'] as const

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const aff = await getAffiliateFromSession(req)
  if (!aff) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  const { id } = await params
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  // Only the specific whitelisted fields are editable.
  const patch: Record<string, unknown> = {}
  if (typeof body.business_name === 'string')    patch.business_name    = body.business_name.trim().slice(0, 200)
  if (typeof body.instagram_handle === 'string') patch.instagram_handle = body.instagram_handle.trim().replace(/^@/, '').slice(0, 80) || null
  if (typeof body.phone === 'string')            patch.phone            = body.phone.trim().slice(0, 40) || null
  if (typeof body.email === 'string')            patch.email            = body.email.trim().toLowerCase().slice(0, 200) || null
  if (typeof body.notes === 'string')            patch.notes            = body.notes.trim().slice(0, 2000) || null
  if (typeof body.next_followup_at === 'string' || body.next_followup_at === null) {
    patch.next_followup_at = body.next_followup_at ? String(body.next_followup_at).slice(0, 10) : null
  }
  if (typeof body.channel === 'string' && (VALID_CHANNELS as readonly string[]).includes(body.channel)) patch.channel = body.channel
  if (typeof body.stage === 'string' && (VALID_STAGES as readonly string[]).includes(body.stage))       patch.stage   = body.stage

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
  }

  // Scope update to this affiliate's own leads — prevents one affiliate
  // from mutating another's rows if they guess an id.
  const { data, error } = await supabaseAdmin
    .from('affiliate_leads')
    .update(patch)
    .eq('id', id)
    .eq('affiliate_id', aff.id)
    .select('id, business_name, instagram_handle, phone, email, channel, stage, notes, next_followup_at, created_at, updated_at')
    .maybeSingle()

  if (error) return NextResponse.json({ error: 'Could not update lead.' }, { status: 500 })
  if (!data)  return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
  return NextResponse.json({ lead: data })
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const aff = await getAffiliateFromSession(req)
  if (!aff) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  const { id } = await params
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const { error } = await supabaseAdmin
    .from('affiliate_leads')
    .delete()
    .eq('id', id)
    .eq('affiliate_id', aff.id)

  if (error) return NextResponse.json({ error: 'Could not delete lead.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
