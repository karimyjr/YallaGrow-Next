'use client'
// Soft glowing orb that drifts with the cursor — the "smoke effect"
// ported from moondev.solutions. MoonDev does it with a full-page
// WebGL2 fragment shader; this uses a single blurred radial-gradient
// div tracking mousemove. Visually the same at this scale, ~150 lines
// of shader code saved.
//
// Lives at z-index: 0 — above the page background, below content.
// pointer-events: none so clicks pass through. Smoothly interpolates
// (not instant) so it reads as "aura following you" not "snap to cursor".
// Hides on touch devices (no cursor, no point). Respects reduced-motion.

import { useEffect, useRef } from 'react'

export default function CursorAura() {
  const auraRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    // Skip on touch-only devices: there's no visible cursor to follow.
    if (typeof window === 'undefined') return
    if (window.matchMedia('(hover: none)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const aura = auraRef.current
    if (!aura) return

    // Target position (where the mouse actually is) vs. displayed position
    // (where the aura is rendered). Each frame we ease the displayed
    // position toward the target — produces the soft "trailing" feel
    // instead of a 1:1 jump.
    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 2
    let currentX = targetX
    let currentY = targetY
    let rafId = 0

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY
    }

    const tick = () => {
      // Lerp factor 0.12 — tuned to feel like MoonDev's glow. Lower = more
      // laggy trail; higher = snappier. 1.0 would be instant.
      currentX += (targetX - currentX) * 0.12
      currentY += (targetY - currentY) * 0.12
      aura.style.transform = `translate3d(${currentX - 300}px, ${currentY - 300}px, 0)`
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('mousemove', handleMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        // Behind content (which starts at z-index: 1 or higher in sections)
        // but above the body background. If a section explicitly uses
        // z-index: -1 for its own background, we're above that too, which
        // is fine — the aura should sit on top of ambient gradients.
        zIndex: 0,
        overflow: 'hidden',
      }}
    >
      <div
        ref={auraRef}
        style={{
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          // Two layered gradients: a tight inner sky core + a wider purple
          // halo. Blurred together, they read as a single luminous orb
          // rather than a flat disc. Opacities kept low so page content
          // still reads comfortably — this is ambience, not spotlight.
          background:
            'radial-gradient(circle at center, rgba(16,161,219,0.18) 0%, rgba(16,161,219,0.08) 25%, transparent 55%),' +
            'radial-gradient(circle at center, rgba(106,70,217,0.10) 0%, transparent 70%)',
          filter: 'blur(40px)',
          willChange: 'transform',
          position: 'absolute',
          top: 0,
          left: 0,
          transform: 'translate3d(-9999px, -9999px, 0)',
        }}
      />
    </div>
  )
}
