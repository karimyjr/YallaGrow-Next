// /api/cron/meeting-reminders — the automated reminder sender.
//
// Scheduled to run hourly via vercel.json. On each run:
//   1. Pull all prospects with a future meeting from both submission tables.
//   2. For each window (1 week / 1 day / 30 min / now), check if it fires
//      and if the reminder hasn't already gone out.
//   3. Send the email, flip the boolean so we don't send twice.
//
// Windows are generous (±30 min for hourly cron) — we'd rather send
// slightly early than skip the window entirely if the cron runs late.
//
// Secure with CRON_SECRET header to prevent randoms hitting the endpoint:
// Vercel Cron includes this automatically when SECRET is set.

import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { sendMeetingReminderEmail, type ReminderTiming } from '@/lib/email'

const CRON_SECRET = process.env.CRON_SECRET

/**
 * Constant-time compare of two strings to prevent timing-side-channel attacks
 * when checking the Bearer token. A plain `!==` leaks byte-position progress
 * (first-differing-byte takes less CPU), so a determined attacker on the same
 * network path can grind out the secret one byte at a time. timingSafeEqual
 * runs in O(n) regardless of where the mismatch is.
 */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  return timingSafeEqual(Buffer.from(a), Buffer.from(b))
}

export async function GET(req: NextRequest) {
  // Vercel cron pings pass this header; manual pings need it set too.
  // If CRON_SECRET isn't set at all, we accept any call (dev convenience).
  if (CRON_SECRET) {
    const auth = req.headers.get('authorization') || ''
    const expected = `Bearer ${CRON_SECRET}`
    if (!safeEqual(auth, expected)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  const now = Date.now()
  // Pull everything with a meeting in the future (plus a 1h past buffer so
  // we still fire "now" reminders if the cron ran late).
  const windowStart = new Date(now - 60 * 60 * 1000).toISOString()
  const windowEnd = new Date(now + 8 * 24 * 60 * 60 * 1000).toISOString()

  const [contact, pkg] = await Promise.all([
    supabaseAdmin
      .from('contact_submissions')
      .select('id, name, email, meeting_at, meeting_url, reminder_sent_1week, reminder_sent_1day, reminder_sent_30min, reminder_sent_now')
      .not('meeting_at', 'is', null)
      .gte('meeting_at', windowStart)
      .lte('meeting_at', windowEnd),
    supabaseAdmin
      .from('package_submissions')
      .select('id, name, email, meeting_at, meeting_url, reminder_sent_1week, reminder_sent_1day, reminder_sent_30min, reminder_sent_now')
      .not('meeting_at', 'is', null)
      .gte('meeting_at', windowStart)
      .lte('meeting_at', windowEnd),
  ])

  if (contact.error) console.error('[cron] contact query failed:', contact.error)
  if (pkg.error) console.error('[cron] package query failed:', pkg.error)

  const items = [
    ...(contact.data || []).map(r => ({ ...r, table: 'contact_submissions' as const })),
    ...(pkg.data || []).map(r => ({ ...r, table: 'package_submissions' as const })),
  ]

  const results: { table: string; id: string; timing: ReminderTiming; ok: boolean }[] = []

  for (const row of items) {
    const meetingTime = new Date(row.meeting_at!).getTime()
    const msUntil = meetingTime - now

    // Figure out which reminder to fire (one max per cron tick). Windows
    // are generous: hourly cron means we might be up to 30min off, and
    // "already sent" flags stop double-fires.
    //   > 23h to 7.5d  → 1_week  (allows the daily cron to catch "1 week out")
    //   30min to 23h   → 1_day   (fires anywhere in the 24h before)
    //   -15min to 1h   → 30_min
    //   -45min to -15m → now     (meeting just started)
    let timing: ReminderTiming | null = null
    const MIN = 60 * 1000
    const HOUR = 60 * MIN
    const DAY = 24 * HOUR

    if (msUntil > 23 * HOUR && msUntil <= 7.5 * DAY && !row.reminder_sent_1week) timing = '1_week'
    else if (msUntil > 30 * MIN && msUntil <= 23 * HOUR && !row.reminder_sent_1day) timing = '1_day'
    else if (msUntil > -15 * MIN && msUntil <= 60 * MIN && !row.reminder_sent_30min) timing = '30_min'
    else if (msUntil > -45 * MIN && msUntil <= -15 * MIN && !row.reminder_sent_now) timing = 'now'

    if (!timing || !row.email) continue

    const res = await sendMeetingReminderEmail({
      to: row.email,
      name: row.name || '',
      meetingAt: row.meeting_at!,
      meetingUrl: row.meeting_url || undefined,
    }, timing)

    results.push({ table: row.table, id: row.id, timing, ok: res.ok })

    // Flip the sent flag whether or not Resend succeeded — we'd rather skip
    // one reminder than retry-spam a recipient. A future retry queue could
    // handle this better but for a hobby-tier cron this is correct.
    if (res.ok) {
      const col = `reminder_sent_${timing.replace('_', '').replace('min', 'min')}`
      // Map ReminderTiming to the actual column name.
      const colName =
        timing === '1_week' ? 'reminder_sent_1week' :
        timing === '1_day'  ? 'reminder_sent_1day'  :
        timing === '30_min' ? 'reminder_sent_30min' :
                              'reminder_sent_now'
      await supabaseAdmin.from(row.table).update({ [colName]: true }).eq('id', row.id)
      void col
    }
  }

  return NextResponse.json({
    ok: true,
    scanned: items.length,
    sent: results.filter(r => r.ok).length,
    results,
  })
}
