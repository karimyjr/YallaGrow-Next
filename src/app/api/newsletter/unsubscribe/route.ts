// src/app/api/newsletter/unsubscribe/route.ts
//
// One-click unsubscribe endpoint. CAN-SPAM / GDPR / CASL compliance:
// every marketing email we send must carry a link to this route that
// unsubscribes the recipient without requiring login. Token is a uuid
// per-subscriber (not per-email), so the same link works even if the
// user clicks it from an old campaign.
//
// Accepts both GET (so a plain <a href> link in an email works on click)
// and POST (for a confirm-and-remove UI if we build one later).
//
// We DON'T delete the row — we flip `subscribed = false` and record the
// time, so if the user resubscribes later we can see the pattern and
// so a second confirm-mail isn't needed for an accidental unsubscribe.

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yallagrow.net'

async function unsubscribeByToken(token: string): Promise<'ok' | 'invalid' | 'already'> {
  if (!token || !/^[0-9a-f-]{20,}$/i.test(token)) return 'invalid'

  const { data: subscriber, error } = await supabaseAdmin
    .from('newsletter_subscribers')
    .select('id, subscribed')
    .eq('unsubscribe_token', token)
    .maybeSingle()

  if (error || !subscriber) return 'invalid'
  if (!subscriber.subscribed) return 'already'

  await supabaseAdmin
    .from('newsletter_subscribers')
    .update({ subscribed: false, unsubscribed_at: new Date().toISOString() })
    .eq('id', subscriber.id)

  return 'ok'
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token') || ''
  const result = await unsubscribeByToken(token)
  return NextResponse.redirect(`${SITE_URL}/newsletter/unsubscribed?status=${result}`)
}

export async function POST(req: NextRequest) {
  let token = ''
  try {
    const body = await req.json()
    token = String(body?.token || '')
  } catch {
    token = req.nextUrl.searchParams.get('token') || ''
  }
  const result = await unsubscribeByToken(token)
  return NextResponse.json({ status: result })
}
