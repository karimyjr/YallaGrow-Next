'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { Icon } from '@/components/ui/Icons'

type IconKey = 'check' | 'alert' | 'close'

function UnsubscribedContent() {
  const params = useSearchParams()
  const status = params.get('status') || 'ok'

  const MESSAGES: Record<string, { title: string; body: string; icon: IconKey; color: string }> = {
    ok: {
      title: "You're unsubscribed.",
      body: "You won't get any more newsletters from us. No hard feelings — if you change your mind, the signup form is always open.",
      icon: 'check',
      color: 'var(--sky)',
    },
    already: {
      title: 'Already unsubscribed.',
      body: "You're not on the newsletter list right now. If you'd like to be, sign up again in the footer.",
      icon: 'check',
      color: 'var(--text-muted)',
    },
    invalid: {
      title: 'Link expired or invalid.',
      body: "This unsubscribe link didn't match any account. If you keep getting emails, reply to one and we'll remove you by hand.",
      icon: 'alert',
      color: '#e0b400',
    },
  }
  const m = MESSAGES[status] || MESSAGES.invalid

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 24px',
    }}>
      <div style={{
        maxWidth: '520px',
        width: '100%',
        padding: '48px 32px',
        background: 'rgba(249,253,254,0.02)',
        border: '1px solid var(--glass-border)',
        borderRadius: '20px',
        textAlign: 'center',
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${m.color}33, ${m.color}11)`,
          border: `1px solid ${m.color}44`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px',
          color: m.color,
        }}>
          <Icon name={m.icon} size={28} />
        </div>
        <h1 style={{
          fontFamily: 'Syne, sans-serif',
          fontWeight: 800,
          fontSize: '1.8rem',
          color: 'var(--white)',
          marginBottom: '14px',
          letterSpacing: '-0.5px',
        }}>
          {m.title}
        </h1>
        <p style={{
          fontSize: '0.92rem',
          color: 'var(--text-muted)',
          lineHeight: 1.7,
          fontWeight: 300,
          marginBottom: '28px',
        }}>
          {m.body}
        </p>
        <Link href="/" className="btn-secondary" style={{ fontSize: '0.85rem' }}>
          Back to yallagrow.net
        </Link>
      </div>
    </div>
  )
}

export default function UnsubscribedPage() {
  return (
    <Suspense fallback={null}>
      <UnsubscribedContent />
    </Suspense>
  )
}
