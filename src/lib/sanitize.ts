// Shared input-sanitization helpers used by the public submission endpoints
// (contact, package, career). Two jobs:
//   1. Normalize emails so "Karim@Gmail.com" and "karim@gmail.com" collapse
//      to the same row — prevents duplicate leads and lookup misses.
//   2. HTML-escape ALL user-supplied values before interpolating them into
//      the admin notification email templates. Without this, anyone can
//      inject a clickable phishing link into info@yallagrow.net's inbox
//      via the name/message fields.

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/** Escape a string for safe interpolation into HTML (attributes or body). */
export function esc(s: string | null | undefined): string {
  if (s == null) return ''
  return String(s).replace(/[&<>"']/g, ch => ESCAPE_MAP[ch])
}

/**
 * Trim + lowercase + Unicode NFKC-normalize, so email identity is
 * consistent across tables.
 *
 * NFKC (Normalization Form Compatibility Composition) collapses
 * compatibility-equivalent characters: full-width `ｆｏｏ@example.com`
 * becomes `foo@example.com`, ligatures split, and decomposed accented
 * characters compose to a single canonical codepoint. Without this,
 * two visually-identical strings can store as different rows.
 *
 * Does NOT prevent IDN/Cyrillic homoglyph attacks (e.g. Cyrillic `о` vs
 * Latin `o`) — those are different codepoints and NFKC leaves them
 * alone. For that layer, pair this with isSafeAsciiEmail at signup.
 */
export function normalizeEmail(s: string | null | undefined): string {
  return String(s ?? '').trim().toLowerCase().normalize('NFKC')
}

/** Minimal RFC-ish email validation (matches the client-side regex). */
export function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
}

/**
 * Reject emails containing any non-printable-ASCII character.
 *
 * Why: Cyrillic/Greek lookalikes (homoglyphs) let an attacker register
 * an account with an email visually identical to an existing user's —
 * `admin@уallagrow.net` (Cyrillic у, U+0443) is a distinct Unicode
 * string from `admin@yallagrow.net` (Latin y, U+0079), but renders the
 * same in most fonts. Attribution games, phishing confusion, and
 * duplicate-account shenanigans follow.
 *
 * Trade-off: a genuinely international address with non-ASCII in the
 * local-part (rare, e.g. 用户@example.jp) is rejected. Acceptable here —
 * Lebanese affiliate signups are ASCII in practice, and email providers
 * generally expect ASCII local-parts.
 */
export function isSafeAsciiEmail(s: string): boolean {
  return /^[\x20-\x7E]+$/.test(s)
}
