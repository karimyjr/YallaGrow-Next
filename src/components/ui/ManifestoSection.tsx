'use client'
// Scroll-scrubbed manifesto section — ports BlueDge's `data-anim="chars-scrub"`
// pattern (observed live on bluedge.me). Text is split into word spans;
// each span's opacity is driven by the scroll progress through the section.
// As the user scrolls past the block, words light up left-to-right,
// top-to-bottom. Scrolling back dims them out — truly "scrubbed", not a
// one-shot reveal.
//
// Implementation note: BlueDge uses a GSAP + ScrollTrigger timeline.
// We don't have GSAP as a dep and I'd rather not add one, so this uses a
// plain scroll listener + requestAnimationFrame to batch updates. For
// desktop with 100 words, that's ~100 opacity writes per frame — well
// under the budget. Falls back to a simple intersection reveal for
// users with prefers-reduced-motion.

import { useEffect, useRef } from 'react'

// YG's own manifesto — written in parallel structure to BlueDge's
// ("we believe … is why we value … reflected in our mantra … but most of
// all we are …") but in YG's voice. Direct, Lebanese, no-BS. NOT a copy
// of BlueDge's text — that would be plagiarism and a quick path to a
// cease-and-desist email.
const MANIFESTO = "At YallaGrow we believe growth is built in the real world, not in slide decks. That is why we value: showing up on time, saying no to shiny objects, writing contracts we actually honour, and shipping work we would run on our own business. This is reflected in our mantra: we don't sell marketing, we build growth. We care about your numbers, your customers, and the people on your team. We are direct, Lebanese, honest, stubborn when it counts — but most of all, we are owners too."

const CLOSER = 'We want to stay small enough to care and sharp enough to deliver.'
const SIGNOFF = 'Grow with us.'

// Unlit words stay faintly visible so the paragraph reads as a shape
// before the scrub reaches it, rather than an empty block.
const DIM = 0.14

export default function ManifestoSection() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const textRef = useRef<HTMLQuoteElement | null>(null)
  const wordsRef = useRef<HTMLSpanElement[]>([])
  const reduced = useRef(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Reduced motion: make every word opaque immediately, skip scroll binding.
    if (reduced.current) {
      wordsRef.current.forEach(w => { if (w) w.style.opacity = '1' })
      return
    }

    const target = textRef.current ?? sectionRef.current
    if (!target) return

    let rafPending = false

    const update = () => {
      rafPending = false
      const rect = target.getBoundingClientRect()
      const vh = window.innerHeight
      // Scrub runs while the paragraph is on screen: starts when its top
      // reaches 85% of the viewport, completes when its bottom reaches 45%.
      // Finishing mid-screen means the reader sees the fully lit text.
      const start = vh * 0.85
      const end = vh * 0.45
      const totalTravel = rect.height + (start - end)
      const progress = Math.max(0, Math.min(1, (start - rect.top) / totalTravel))

      const words = wordsRef.current
      const n = words.length
      if (!n) return

      const windowSize = 0.06
      for (let i = 0; i < n; i++) {
        const w = words[i]
        if (!w) continue
        const threshold = (i / n) * (1 - windowSize)
        const local = Math.max(0, Math.min(1, (progress - threshold) / windowSize))
        w.style.opacity = String(DIM + (1 - DIM) * local)
      }
    }

    const onScroll = () => {
      if (rafPending) return
      rafPending = true
      requestAnimationFrame(update)
    }

    update() // initial paint
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Split the full body (manifesto + closer) into words. CLOSER is rendered
  // on its own line below but shares the same scroll scrub.
  const allBodyWords = (MANIFESTO + ' ' + CLOSER).split(' ')
  wordsRef.current = []
  let wordIndex = 0

  const renderWords = (text: string) => {
    return text.split(' ').map((word, i) => {
      const idx = wordIndex++
      return (
        <span
          key={`${idx}-${word}`}
          ref={el => { if (el) wordsRef.current[idx] = el }}
          style={{
            display: 'inline-block',
            opacity: DIM,
            marginRight: i < text.split(' ').length - 1 ? '0.28em' : 0,
          }}
        >
          {word}
        </span>
      )
    })
  }

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      style={{
        position: 'relative',
        padding: 'clamp(120px, 18vh, 200px) 6%',
        minHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, rgba(0,0,0,0.3), rgba(0,0,0,0.5))',
        borderTop: '1px solid var(--glass-border)',
        borderBottom: '1px solid var(--glass-border)',
        overflow: 'hidden',
      }}
    >
      {/* Ambient radial glow — sits above the cursor aura (z-index 0) but
          below the text (z-index 2) so text stays readable. */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(16,161,219,0.08), transparent 70%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      <div style={{ maxWidth: '1000px', margin: '0 auto', position: 'relative', zIndex: 2, width: '100%' }}>
        <div style={{
          fontSize: '0.72rem',
          fontWeight: 700,
          letterSpacing: '3px',
          textTransform: 'uppercase',
          color: 'var(--sky)',
          marginBottom: '32px',
          opacity: 0.8,
        }}>
          YallaGrow Manifesto
        </div>

        <blockquote
          ref={textRef}
          style={{
            margin: 0,
            fontFamily: 'Syne, sans-serif',
            fontWeight: 500,
            fontSize: 'clamp(1.4rem, 3.2vw, 2.4rem)',
            lineHeight: 1.4,
            letterSpacing: '-0.5px',
            color: 'var(--white)',
            marginBottom: '48px',
          }}
        >
          {renderWords(MANIFESTO)}
          <br />
          <br />
          <span style={{ color: 'var(--sky)', fontStyle: 'italic' }}>
            {renderWords(CLOSER)}
          </span>
        </blockquote>

        {/* Signoff — mimics BlueDge's "Get lost." punchy closer line */}
        <div
          style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            fontSize: 'clamp(2.4rem, 7vw, 5.5rem)',
            letterSpacing: '-2px',
            lineHeight: 1,
            background: 'linear-gradient(135deg, var(--sky), var(--purple))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginTop: '40px',
          }}
        >
          {SIGNOFF}
        </div>
      </div>
    </section>
  )
}
