// /api/admin/prospects/[id] — update a prospect's stage + admin notes.
// Source table is identified by the `source` query/body field since the
// id space is UUID (unique across both tables anyway, but we route
// explicitly to avoid a double-lookup).

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { requireAdmin } from '@/lib/admin-auth'
import { sendMeetingBookedEmail } from '@/lib/email'

const VALID_STAGES = ['new', 'contacted', 'meeting_booked', 'proposal_sent', 'signed', 'lost'] as const

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauth = requireAdmin(req)
  if (unauth) return unauth

  const { id } = await params
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const source = String(body.source || '').toLowerCase()
  if (source !== 'contact' && source !== 'package') {
    return NextResponse.json({ error: 'source must be "contact" or "package"' }, { status: 400 })
  }
  const table = source === 'contact' ? 'contact_submissions' : 'package_submissions'

  const patch: Record<string, unknown> = {}
  if (typeof body.stage === 'string' && (VALID_STAGES as readonly string[]).includes(body.stage)) {
    patch.prospect_stage = body.stage
  }
  if (typeof body.admin_notes === 'string') {
    patch.admin_notes = body.admin_notes.trim().slice(0, 2000) || null
  }
  // Meeting scheduling — accept ISO datetime and a URL. A new meeting_at
  // triggers the "booked" email + the DB trigger resets reminder flags so
  // the cron fires them from the new time.
  if (typeof body.meeting_at === 'string' || body.meeting_at === null) {
    if (body.meeting_at === null) {
      patch.meeting_at = null
    } else {
      const d = new Date(body.meeting_at as string)
      if (!isNaN(d.getTime())) patch.meeting_at = d.toISOString()
    }
  }
  if (typeof body.meeting_url === 'string' || body.meeting_url === null) {
    patch.meeting_url = body.meeting_url === null
      ? null
      : (body.meeting_url as string).trim().slice(0, 500) || null
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
  }

  // Read prior row for the booked-email decision.
  const { data: prior } = await supabaseAdmin
    .from(table)
    .select('name, email, meeting_at')
    .eq('id', id)
    .maybeSingle()

  const { data, error } = await supabaseAdmin
    .from(table)
    .update(patch)
    .eq('id', id)
    .select('id, prospect_stage, admin_notes, prospect_updated_at, meeting_at, meeting_url')
    .maybeSingle()

  if (error) return NextResponse.json({ error: 'Update failed.' }, { status: 500 })
  if (!data)  return NextResponse.json({ error: 'Prospect not found' }, { status: 404 })

  // If meeting_at changed to a new non-null time, fire the booking email.
  const newMeetingAt = data.meeting_at as string | null
  const priorMeetingAt = prior?.meeting_at as string | null
  if (newMeetingAt && newMeetingAt !== priorMeetingAt && prior?.email) {
    sendMeetingBookedEmail({
      to: prior.email,
      name: prior.name || '',
      meetingAt: newMeetingAt,
      meetingUrl: data.meeting_url || undefined,
    }).catch(err => console.error('[prospects PATCH] meeting booked email failed:', err))
  }

  return NextResponse.json({ updated: data })
}
