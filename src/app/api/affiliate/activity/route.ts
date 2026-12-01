// /api/affiliate/activity — outreach logging + aggregated stats.
// GET  → last 30 days of rows aggregated by date + totals/streak
// POST → log one activity entry (channel + count + optional notes)

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { getAffiliateFromSession } from '@/lib/affiliate-auth'

const VALID_CHANNELS = ['whatsapp', 'instagram', 'face', 'phone', 'email', 'followup', 'other'] as const

interface ActivityRow {
  id: string
  activity_date: string
  channel: string | null
  count: number
  notes: string | null
  created_at: string
}

export async function GET(req: NextRequest) {
  const aff = await getAffiliateFromSession(req)
  if (!aff) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  // Pull last 30 days of raw rows.
  const since = new Date()
  since.setDate(since.getDate() - 30)
  const sinceStr = since.toISOString().slice(0, 10)

  const { data, error } = await supabaseAdmin
    .from('affiliate_activity')
    .select('id, activity_date, channel, count, notes, created_at')
    .eq('affiliate_id', aff.id)
    .gte('activity_date', sinceStr)
    .order('activity_date', { ascending: false })

  if (error) return NextResponse.json({ error: 'Could not load activity.' }, { status: 500 })

  const rows: ActivityRow[] = data || []

  // Aggregate by date → total count that day.
  const byDay: Record<string, number> = {}
  for (const r of rows) byDay[r.activity_date] = (byDay[r.activity_date] || 0) + r.count

  // Current streak: count consecutive days ending today or yesterday where
  // byDay has > 0. (Yesterday counts so the streak isn't broken by "haven't
  // logged today yet" at 2am.)
  const today = new Date()
  let streak = 0
  for (let i = 0; i < 60; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const k = d.toISOString().slice(0, 10)
    if (byDay[k] && byDay[k] > 0) {
      streak++
    } else if (i === 0) {
      // No activity today — that's OK, tomorrow's streak not broken yet.
      continue
    } else {
      break
    }
  }

  const total30d = rows.reduce((s, r) => s + r.count, 0)
  const total7d = rows
    .filter(r => {
      const d = new Date(r.activity_date)
      const diff = (today.getTime() - d.getTime()) / 86400000
      return diff <= 7
    })
    .reduce((s, r) => s + r.count, 0)

  return NextResponse.json({
    rows,
    byDay,
    totals: { d7: total7d, d30: total30d, streak },
  })
}

export async function POST(req: NextRequest) {
  const aff = await getAffiliateFromSession(req)
  if (!aff) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const countNum = Number(body.count)
  if (!Number.isFinite(countNum) || countNum < 1 || countNum > 1000) {
    return NextResponse.json({ error: 'count must be a positive number up to 1000' }, { status: 400 })
  }
  const channel = typeof body.channel === 'string' && (VALID_CHANNELS as readonly string[]).includes(body.channel) ? body.channel : null
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) || null : null
  const activity_date = typeof body.activity_date === 'string'
    ? String(body.activity_date).slice(0, 10)
    : new Date().toISOString().slice(0, 10)

  const { data, error } = await supabaseAdmin
    .from('affiliate_activity')
    .insert({
      affiliate_id: aff.id,
      activity_date,
      channel,
      count: Math.floor(countNum),
      notes,
    })
    .select('id, activity_date, channel, count, notes, created_at')
    .single()

  if (error) {
    console.error('[affiliate-activity POST] insert error:', error)
    return NextResponse.json({ error: 'Could not log activity.' }, { status: 500 })
  }
  return NextResponse.json({ entry: data })
}
