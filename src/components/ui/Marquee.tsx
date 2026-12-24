// Infinite horizontal scrolling strip — BlueDge-style hero band.
//
// How it works: we duplicate the children once so the track is 2x wide,
// then translateX(-50%) in a CSS loop. At the moment the first copy
// scrolls off-screen left, the second copy is in the exact same place,
// so the jump is seamless. Zero JS past layout — pure CSS animation,
// paused on hover and skipped when prefers-reduced-motion is set
// (both rules live in globals.css).
//
// Usage:
//   <Marquee items={["Meta Ads", "Content", "Strategy"]} />
//   <Marquee items={[...]} direction="right" speed="slow" />
export default function Marquee({
  items,
  direction = 'left',
  separator = '·',
}: {
  items: string[]
  direction?: 'left' | 'right'
  /** Dot, slash, or whatever sits between items. Use null for no separator. */
  separator?: string | null
}) {
  const trackClass = direction === 'left' ? 'marquee-track' : 'marquee-track-reverse'

  return (
    <div
      className="marquee"
      style={{
        overflow: 'hidden',
        width: '100%',
        position: 'relative',
        // Soft edge fade so the items dissolve at the viewport edges
        // instead of hard-clipping. Mask is well-supported, no fallback needed.
        maskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)',
      }}
    >
      <div
        className={trackClass}
        style={{
          display: 'inline-flex',
          gap: '48px',
          whiteSpace: 'nowrap',
          willChange: 'transform',
          paddingRight: '48px',
        }}
      >
        {/* Render the list twice. The CSS animation moves the track by -50%
            so the second copy sits exactly where the first started, yielding
            a seamless loop. */}
        {[...items, ...items].map((item, i) => (
          <span
            key={i}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '48px',
              fontFamily: 'Syne, sans-serif',
              fontWeight: 700,
              fontSize: 'clamp(1.6rem, 4vw, 3.4rem)',
              letterSpacing: '-1px',
              color: 'var(--white)',
              lineHeight: 1.1,
            }}
          >
            {item}
            {separator && (
              <span style={{ color: 'var(--sky)', opacity: 0.7 }} aria-hidden="true">
                {separator}
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}
