'use client'
// Smooth-scroll provider. Ported after reviewing moondev.solutions which
// uses Lenis to give the page a buttery, inertia-based glide instead of
// the OS-default stepped scroll. Install: `npm i lenis`.
//
// Mounted once in the root layout wrapping everything. Respects
// prefers-reduced-motion — users with that OS setting get the native
// scroll, as they should.

import { useEffect } from 'react'
import Lenis from 'lenis'

export default function LenisProvider() {
  useEffect(() => {
    // Opt out for anyone who asked their OS for reduced motion.
    const prefersReduced = typeof window !== 'undefined'
      && window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const lenis = new Lenis({
      duration: 1.1,
      // Standard inertial easing (expo out). Feels like MoonDev / BlueDge
      // without being sluggish.
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    })

    let rafId = 0
    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  return null
}
