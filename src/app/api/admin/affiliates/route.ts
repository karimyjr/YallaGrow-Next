// Admin API — affiliates table CRUD via service role (bypasses RLS)
import { NextRequest, NextResponse } from 'next/server'

// Opt out of all caching — admin pages must always see fresh data.
export const dynamic = 'force-dynamic'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { requireAdmin } from '@/lib/admin-auth'
import { sendAffiliateApprovedEmail } from '@/lib/email'

export async function GET(req: NextRequest) {
  const err = requireAdmin(req)
  if (err) return err

  const { data, error } = await supabaseAdmin
    .from('affiliates')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ affiliates: data || [] })
}

export async function PATCH(req: NextRequest) {
  const err = requireAdmin(req)
  if (err) return err

  try {
    const { id, status } = await req.json()
    if (!id || !status) {
      return NextResponse.json({ error: 'id and status required' }, { status: 400 })
    }

    // Read the affiliate's prior state so we know whether we're flipping
    // them from pending → approved (if so, send the welcome email).
    const { data: prior } = await supabaseAdmin
      .from('affiliates')
      .select('status, email, full_name, ref_code')
      .eq('id', id)
      .maybeSingle()

    const { error } = await supabaseAdmin
      .from('affiliates')
      .update({ status })
      .eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    // Fire welcome email only on the pending → active/approved transition.
    const priorStatus = String(prior?.status || '').toLowerCase()
    const newStatus = String(status || '').toLowerCase()
    const wasPending = priorStatus === 'pending' || priorStatus === ''
    const isNowApproved = newStatus === 'approved' || newStatus === 'active'
    if (wasPending && isNowApproved && prior?.email && prior?.ref_code) {
      sendAffiliateApprovedEmail(prior.email, prior.full_name || '', prior.ref_code)
        .catch(err => console.error('[admin/affiliates PATCH] approval email failed:', err))
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const err = requireAdmin(req)
  if (err) return err

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const { error } = await supabaseAdmin.from('affiliates').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
