// /api/affiliate/leads — list + create
// GET  → all leads for the current affiliate, newest first
// POST → create one lead (body: business_name required, rest optional)

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { getAffiliateFromSession } from '@/lib/affiliate-auth'

const VALID_STAGES = ['cold', 'warmed', 'contacted', 'replied', 'meeting', 'signed', 'lost'] as const
const VALID_CHANNELS = ['whatsapp', 'instagram', 'face', 'phone', 'email', 'other'] as const

export async function GET(req: NextRequest) {
  const aff = await getAffiliateFromSession(req)
  if (!aff) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  const { data, error } = await supabaseAdmin
    .from('affiliate_leads')
    .select('id, business_name, instagram_handle, phone, email, channel, stage, notes, next_followup_at, created_at, updated_at')
    .eq('affiliate_id', aff.id)
    .order('updated_at', { ascending: false })

  if (error) return NextResponse.json({ error: 'Could not load leads.' }, { status: 500 })
  return NextResponse.json({ leads: data || [] })
}

export async function POST(req: NextRequest) {
  const aff = await getAffiliateFromSession(req)
  if (!aff) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const business_name = String(body.business_name || '').trim()
  if (!business_name) return NextResponse.json({ error: 'business_name is required' }, { status: 400 })

  const channel = typeof body.channel === 'string' && (VALID_CHANNELS as readonly string[]).includes(body.channel) ? body.channel : null
  const stage = typeof body.stage === 'string' && (VALID_STAGES as readonly string[]).includes(body.stage) ? body.stage : 'cold'

  const row = {
    affiliate_id: aff.id,
    business_name: business_name.slice(0, 200),
    instagram_handle: body.instagram_handle ? String(body.instagram_handle).trim().replace(/^@/, '').slice(0, 80) : null,
    phone: body.phone ? String(body.phone).trim().slice(0, 40) : null,
    email: body.email ? String(body.email).trim().toLowerCase().slice(0, 200) : null,
    channel,
    stage,
    notes: body.notes ? String(body.notes).trim().slice(0, 2000) : null,
    next_followup_at: body.next_followup_at ? String(body.next_followup_at).slice(0, 10) : null,
  }

  const { data, error } = await supabaseAdmin
    .from('affiliate_leads')
    .insert(row)
    .select('id, business_name, instagram_handle, phone, email, channel, stage, notes, next_followup_at, created_at, updated_at')
    .single()

  if (error) {
    console.error('[affiliate-leads POST] insert error:', error)
    return NextResponse.json({ error: 'Could not save lead.' }, { status: 500 })
  }
  return NextResponse.json({ lead: data })
}
