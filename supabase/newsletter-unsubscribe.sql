-- Adds unsubscribe mechanics to newsletter_subscribers.
--
-- Current gap: welcome email says "unsubscribe anytime" but there's no
-- actual unsubscribe link or endpoint. CAN-SPAM, GDPR, CASL all require
-- a working one-click opt-out in every marketing email.
--
-- Run once in Supabase SQL Editor.

alter table public.newsletter_subscribers
  add column if not exists unsubscribe_token uuid default gen_random_uuid(),
  add column if not exists subscribed boolean not null default true,
  add column if not exists unsubscribed_at timestamptz;

-- Backfill tokens for existing rows that pre-date this migration.
update public.newsletter_subscribers
  set unsubscribe_token = gen_random_uuid()
  where unsubscribe_token is null;

create unique index if not exists newsletter_unsubscribe_token_idx
  on public.newsletter_subscribers (unsubscribe_token);

create index if not exists newsletter_subscribed_idx
  on public.newsletter_subscribers (subscribed);
