'use client'

import { useState, type CSSProperties } from 'react'
import { LogOut } from 'lucide-react'

type LogoutButtonProps = {
  onSignOut: () => void | Promise<void>
  variant?: 'icon' | 'text'
  style?: CSSProperties
  className?: string
}

export default function LogoutButton({
  onSignOut,
  variant = 'text',
  style,
  className = '',
}: LogoutButtonProps) {
  const [isSigningOut, setIsSigningOut] = useState(false)

  const handleSignOut = () => {
    if (isSigningOut) return
    setIsSigningOut(true)
    window.setTimeout(() => {
      void onSignOut()
    }, 620)
  }

  return (
    <>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isSigningOut}
        aria-label={isSigningOut ? 'Signing out' : 'Sign out'}
        aria-busy={isSigningOut}
        className={`logout-button logout-button--${variant} ${isSigningOut ? 'is-signing-out' : ''} ${className}`.trim()}
        style={style}
      >
        <span className="logout-icon-wrap" aria-hidden="true">
          <LogOut className="logout-icon" size={variant === 'icon' ? 15 : 14} strokeWidth={2.1} />
          <span className="logout-trail" />
        </span>
        <span className="logout-label">{isSigningOut ? 'Signing out…' : variant === 'icon' ? '' : 'Sign Out'}</span>
      </button>
      <style>{`
        .logout-button {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          overflow: hidden;
          isolation: isolate;
          transition: color 180ms ease, background 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;
        }
        .logout-button--icon {
          width: 32px;
          height: 32px;
          flex: 0 0 32px;
          padding: 0;
          border: 1px solid transparent;
          border-radius: 10px;
          color: rgba(255,255,255,0.62);
          background: transparent;
          cursor: pointer;
        }
        .logout-button--icon:hover {
          color: #ff8585;
          border-color: rgba(255,100,100,0.2);
          background: rgba(239,68,68,0.1);
        }
        .logout-button--text { cursor: pointer; }
        .logout-button:disabled { cursor: wait; }
        .logout-icon-wrap { position: relative; display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; }
        .logout-icon { position: relative; z-index: 1; transition: transform 420ms cubic-bezier(.2,.8,.2,1), opacity 280ms ease; }
        .logout-label { white-space: nowrap; transition: opacity 180ms ease, transform 260ms ease; }
        .logout-trail {
          position: absolute;
          right: 8px;
          width: 17px;
          height: 1px;
          opacity: 0;
          background: currentColor;
          box-shadow: 0 4px currentColor, 0 -4px currentColor;
          transform: scaleX(.25);
          transform-origin: right;
        }
        .logout-button.is-signing-out { color: #ffd7d7 !important; border-color: rgba(255,95,95,.45) !important; background: rgba(239,68,68,.18) !important; box-shadow: 0 0 0 4px rgba(239,68,68,.07), 0 0 24px rgba(239,68,68,.2) !important; }
        .logout-button.is-signing-out .logout-icon { opacity: 0; transform: translateX(19px) scale(.72) rotate(-16deg); }
        .logout-button.is-signing-out .logout-trail { opacity: .9; transform: scaleX(1); transition: transform 260ms ease, opacity 120ms ease; }
        .logout-button.is-signing-out .logout-label { animation: logout-label-in 260ms ease both; }
        @keyframes logout-label-in { from { opacity: .3; transform: translateX(-5px); } to { opacity: 1; transform: translateX(0); } }
        @media (prefers-reduced-motion: reduce) {
          .logout-button, .logout-icon, .logout-label, .logout-trail { transition: none !important; animation: none !important; }
        }
      `}</style>
    </>
  )
}
