'use client'
// Reads ?ref=<CODE> from the URL on mount and drops yg_ref as a cookie
// for 60 days. Lets the attribution persist across the visitor's session
// so that when they fill a contact/package form minutes or days later,
// the submission still credits the affiliate.
//
// /r/<CODE> already sets this cookie server-side. This component handles
// the direct ?ref=CODE case (an affiliate who shared a /?ref= link, or
// someone who typed the URL by hand).

import { useEffect } from 'react'

export default function AttributionCookie() {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const ref = (params.get('ref') || '').trim().toUpperCase()
      if (!/^[A-Z0-9]{2,40}$/.test(ref)) return
      // 60 days, Lax so it travels with top-level navigations the form POST
      // originates from. Secure on HTTPS.
      const secure = window.location.protocol === 'https:' ? '; Secure' : ''
      const maxAge = 60 * 60 * 24 * 60
      document.cookie = `yg_ref=${ref}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`
    } catch { /* ignore */ }
  }, [])
  return null
}
