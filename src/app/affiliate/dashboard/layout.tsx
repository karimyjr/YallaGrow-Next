'use client'
// Session gate + sidebar frame shared by every /affiliate/dashboard/* page.
// Fetches /me-session once on mount, then:
//   - no session + on the root (/affiliate/dashboard):    show <AffiliateLogin>
//   - no session + on any sub-route (/referrals, …):      redirect to root
//   - session:                                            render sidebar + AffiliateProvider + children

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import GlassSidebar, {
  GLASS_SIDEBAR_WIDTH_EXPANDED,
  type NavGroup,
} from '@/components/ui/GlassSidebar'
import { AffiliateProvider, type Affiliate, type Referral } from '@/components/affiliate/AffiliateContext'
import AffiliateLogin from '@/components/affiliate/AffiliateLogin'

const ROOT_PATH = '/affiliate/dashboard'
const RES = '/affiliate/dashboard/resources'

/** Map playbook sub-route segment → the sidebar item id for its top-level
 *  parent. Used to resolve activeId when on /resources/<segment>. */
const RES_SUBROUTE_TO_ID: Record<string, string> = {
  leads: 'res-leads',
  channels: 'res-channels',
  scripts: 'res-scripts',
  timing: 'res-timing',
  objections: 'res-objections',
  dont: 'res-dont',
  pitch: 'res-pitch',
  faq: 'res-faq',
}

/** window.location.hash, kept in sync with the browser. Returns the hash
 *  without the leading '#'. SSR-safe: returns '' during pre-hydration. */
function useHash(): string {
  const [hash, setHash] = useState('')
  useEffect(() => {
    const read = () => setHash(window.location.hash.replace(/^#/, ''))
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  return hash
}

// Playbook sub-nav is expanded as children under each top-level section.
// Each child deep-links to a hash anchor on the resources page so the
// user lands at that specific section — scroll handling is already baked
// into SectionTitle / channel-card / template-card wrappers via
// scroll-margin-top.
const GROUPS: NavGroup[] = [
  {
    label: null,
    items: [
      { id: 'overview',  icon: 'home',      label: 'Overview',  href: '/affiliate/dashboard' },
      { id: 'leads',     icon: 'briefcase', label: 'Leads',     href: '/affiliate/dashboard/leads' },
      { id: 'referrals', icon: 'handshake', label: 'Referrals', href: '/affiliate/dashboard/referrals' },
      { id: 'payouts',   icon: 'dollar',    label: 'Payouts',   href: '/affiliate/dashboard/payouts' },
    ],
  },
  {
    label: 'The playbook',
    items: [
      // Each top-level item routes to its own sub-page. Children, where
      // present, deep-link to anchors WITHIN that sub-page — since each
      // sub-page is short (one section), the scroll is instant and the
      // "glitch" of jumping within a 2000-line parent page is gone.
      {
        id: 'res-leads', icon: 'search', label: 'Find leads',
        href: `${RES}/leads`,
        children: [
          { id: 'leads-instagram',    icon: 'search', label: 'Instagram tags',    href: `${RES}/leads#leads-instagram` },
          { id: 'leads-delivery',     icon: 'search', label: 'Delivery apps',     href: `${RES}/leads#leads-delivery` },
          { id: 'leads-maps',         icon: 'search', label: 'Google Maps',       href: `${RES}/leads#leads-maps` },
          { id: 'leads-walks',        icon: 'search', label: 'Street walks',      href: `${RES}/leads#leads-walks` },
          { id: 'leads-yellow-pages', icon: 'search', label: 'Yellow Pages LB',   href: `${RES}/leads#leads-yellow-pages` },
          { id: 'leads-facebook',     icon: 'search', label: 'Facebook groups',   href: `${RES}/leads#leads-facebook` },
          { id: 'leads-network',      icon: 'search', label: 'Your network',      href: `${RES}/leads#leads-network` },
        ],
      },
      {
        id: 'res-channels', icon: 'sparkle', label: 'Channels',
        href: `${RES}/channels`,
        children: [
          { id: 'ch-whatsapp', icon: 'sparkle', label: 'WhatsApp',      href: `${RES}/channels#ch-whatsapp` },
          { id: 'ch-ig',       icon: 'sparkle', label: 'Instagram DM',  href: `${RES}/channels#ch-ig` },
          { id: 'ch-face',     icon: 'sparkle', label: 'Face-to-face',  href: `${RES}/channels#ch-face` },
          { id: 'ch-phone',    icon: 'sparkle', label: 'Phone call',    href: `${RES}/channels#ch-phone` },
          { id: 'ch-email',    icon: 'sparkle', label: 'Email',         href: `${RES}/channels#ch-email` },
        ],
      },
      {
        id: 'res-scripts', icon: 'edit', label: 'Scripts',
        href: `${RES}/scripts`,
        children: [
          { id: 'script-whatsapp-first', icon: 'edit', label: 'WhatsApp — first',   href: `${RES}/scripts#script-whatsapp-first` },
          { id: 'script-ig-warmed',      icon: 'edit', label: 'Instagram — warmed', href: `${RES}/scripts#script-ig-warmed` },
          { id: 'script-ig-cold',        icon: 'edit', label: 'Instagram — cold',   href: `${RES}/scripts#script-ig-cold` },
          { id: 'script-face-to-face',   icon: 'edit', label: 'Face-to-face',       href: `${RES}/scripts#script-face-to-face` },
          { id: 'script-phone-opener',   icon: 'edit', label: 'Phone opener',       href: `${RES}/scripts#script-phone-opener` },
          { id: 'script-followup-day3',  icon: 'edit', label: 'Day-3 follow-up',    href: `${RES}/scripts#script-followup-day3` },
          { id: 'script-email-formal',   icon: 'edit', label: 'Email — formal',     href: `${RES}/scripts#script-email-formal` },
        ],
      },
      { id: 'res-timing',     icon: 'bar-chart', label: 'When to send',   href: `${RES}/timing` },
      { id: 'res-objections', icon: 'brain',     label: 'Objections',     href: `${RES}/objections` },
      { id: 'res-dont',       icon: 'close',     label: 'What NOT to do', href: `${RES}/dont` },
      { id: 'res-pitch',      icon: 'star',      label: 'Pitch sheet',    href: `${RES}/pitch` },
      { id: 'res-faq',        icon: 'brain',     label: 'FAQ',            href: `${RES}/faq` },
    ],
  },
]

export default function AffiliateDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname() || ROOT_PATH
  const [payload, setPayload] = useState<{ affiliate: Affiliate; referrals: Referral[] } | null>(null)
  const [checking, setChecking] = useState(true)

  // Initial session check — reads the httpOnly session cookie by hitting
  // /me-session. Not sessionStorage, so no setState-in-effect concern about
  // a syncExternalStore refactor.
  useEffect(() => {
    let cancelled = false
    fetch('/api/affiliate/me-session', { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then(p => { if (!cancelled) setPayload(p) })
      .catch(() => { /* treated as no session */ })
      .finally(() => { if (!cancelled) setChecking(false) })
    return () => { cancelled = true }
  }, [])

  // Sub-route guard: if the user hits /referrals etc. without a session,
  // bounce them to the root where the login form lives.
  useEffect(() => {
    if (checking) return
    if (!payload && pathname !== ROOT_PATH) router.replace(ROOT_PATH)
  }, [checking, payload, pathname, router])

  // Track current hash so playbook sub-items highlight when the user is
  // at the matching anchor. Must run before the early returns to keep
  // hook order stable across renders.
  const hash = useHash()

  const refresh = async () => {
    const r = await fetch('/api/affiliate/me-session', { credentials: 'include' })
    if (!r.ok) return
    const p = await r.json()
    setPayload(p)
  }

  const signOut = async () => {
    await fetch('/api/affiliate/signout-session', { method: 'POST', credentials: 'include' })
    setPayload(null)
    router.replace(ROOT_PATH)
  }

  if (checking) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--dark2)', display: 'grid', placeItems: 'center', color: 'var(--text-dim)', fontSize: '0.86rem' }}>
        Loading dashboard…
      </div>
    )
  }

  // Not logged in → root shows the login form; sub-routes already redirected above.
  if (!payload) {
    if (pathname === ROOT_PATH) return <AffiliateLogin onLoggedIn={setPayload} />
    return null  // redirect is in flight
  }

  // Logged in — provide context, render sidebar + content frame.
  // activeId resolution:
  //   /referrals*                    → 'referrals'
  //   /payouts*                      → 'payouts'
  //   /resources (index)             → no highlight (undefined)
  //   /resources/<segment>           → 'res-<segment>' (parent highlighted)
  //   /resources/<segment>#<anchor>  → the anchor id (child highlighted)
  //   anything else                  → 'overview'
  let activeId: string | undefined
  if (pathname.startsWith('/affiliate/dashboard/referrals')) {
    activeId = 'referrals'
  } else if (pathname.startsWith('/affiliate/dashboard/payouts')) {
    activeId = 'payouts'
  } else if (pathname.startsWith('/affiliate/dashboard/leads')) {
    activeId = 'leads'
  } else if (pathname.startsWith('/affiliate/dashboard/resources/')) {
    // Extract the segment after /resources/.
    const seg = pathname.split('/affiliate/dashboard/resources/')[1]?.split('/')[0] || ''
    const parentId = RES_SUBROUTE_TO_ID[seg]
    // Hash wins — e.g. /resources/channels#ch-whatsapp → 'ch-whatsapp'.
    activeId = hash || parentId
  } else if (pathname === '/affiliate/dashboard/resources') {
    // Index page — no sub-item highlighted. Parent "playbook" group is
    // the implicit location.
    activeId = undefined
  } else {
    activeId = 'overview'
  }

  const firstName = payload.affiliate.full_name.split(' ')[0]

  return (
    <AffiliateProvider value={{ affiliate: payload.affiliate, referrals: payload.referrals, refresh, signOut }}>
      <div style={{
        minHeight: '100vh',
        background: 'var(--dark2)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Ambient orbs */}
        <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-15%', left: '-10%', width: '55vw', height: '55vw', background: 'radial-gradient(circle, rgba(16,161,219,0.18), transparent 60%)', filter: 'blur(60px)' }} />
          <div style={{ position: 'absolute', bottom: '-20%', right: '-15%', width: '60vw', height: '60vw', background: 'radial-gradient(circle, rgba(141,92,255,0.14), transparent 60%)', filter: 'blur(80px)' }} />
        </div>

        <GlassSidebar
          badge="Affiliate"
          workspaceSubtitle="Affiliate portal"
          groups={GROUPS}
          activeId={activeId}
          user={{
            name: firstName,
            email: payload.affiliate.email,
            initials: firstName.slice(0, 1).toUpperCase(),
          }}
          onSignOut={signOut}
          promo={{
            title: 'Share your link',
            subtitle: 'Copy & send to a client',
            ctaLabel: 'Copy',
            onClick: () => {
              const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yallagrow.net'
              navigator.clipboard.writeText(`${siteUrl}/r/${payload.affiliate.ref_code}`).catch(() => {})
            },
          }}
          search={{
            placeholder: 'Jump to section…',
            // ⌘K → fuzzy-match against the section label, then route.
            onSubmit: (q) => {
              const needle = q.trim().toLowerCase()
              if (!needle) return
              const allItems = GROUPS.flatMap(g => g.items)
              const hit = allItems.find(i => i.label.toLowerCase().includes(needle))
              if (hit?.href) router.push(hit.href)
            },
          }}
        />

        <div
          className="aff-content"
          style={{
            paddingLeft: `calc(var(--yg-sidebar-width, ${GLASS_SIDEBAR_WIDTH_EXPANDED}px) + 28px)`,
            paddingRight: '28px',
            paddingTop: '24px',
            paddingBottom: '48px',
            position: 'relative',
            zIndex: 1,
            transition: 'padding-left 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
            // Removed the 1200px cap — it was pinning content to the left
            // and leaving a huge black void on 1440+ screens. Bento grid
            // below handles its own layout within the full width.
          }}
        >
          {children}
        </div>

        <style>{`
          @media (max-width: 640px) {
            .aff-content {
              padding-left: 16px !important;
              padding-right: 16px !important;
              padding-top: 72px !important;  /* room for hamburger */
            }
          }
        `}</style>
      </div>
    </AffiliateProvider>
  )
}
