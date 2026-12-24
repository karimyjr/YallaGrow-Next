'use client'
// Full-page WebGL fragment shader rendering a soft glowing aura that
// tracks the cursor — ports moondev.solutions' effect without the heavy
// JS framework. Hand-rolled vanilla WebGL:
//   - Fullscreen quad (2 triangles).
//   - Fragment shader samples distance from the mouse, applies a
//     smoothstep falloff, modulates with low-res value noise for an
//     organic "breathing" look, mixes sky (#10a1db) → purple (#6a46d9).
//   - RAF loop updates uTime/uMouse uniforms each frame.
//
// Skips on touch devices, hidden-tab, and prefers-reduced-motion.
// Resizes on window resize + devicePixelRatio changes.

import { useEffect, useRef } from 'react'

// ─── shaders ──────────────────────────────────────────────────────────
const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2  uResolution;
uniform vec2  uMouse;
uniform float uTime;

// 2D value noise
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
// Fractal brownian motion for softer, layered noise
float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p *= 2.0;
    amp *= 0.5;
  }
  return v;
}

void main() {
  // Normalise to [0,1] with aspect correction so a circle looks round.
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 mouse = uMouse / uResolution.xy;
  mouse.y = 1.0 - mouse.y; // webgl y is bottom-up
  float aspect = uResolution.x / uResolution.y;
  vec2 d = (uv - mouse) * vec2(aspect, 1.0);
  float dist = length(d);

  // Tight radial falloff — much smaller and softer than first pass.
  // Previous values (0.45 outer, 0.12 inner, 0.55 strength) painted
  // a giant bright blob on the hero that looked broken, not subtle.
  // These numbers match the near-invisible aura MoonDev ships.
  float outer = smoothstep(0.18, 0.0, dist);
  float inner = smoothstep(0.05, 0.0, dist);
  float glow  = outer * 0.25 + inner * 0.35;

  // Organic shimmer — low-freq fbm scaled by distance so the edges
  // feel like smoke lifting rather than a flat disc.
  float warp = fbm(uv * 3.5 + uTime * 0.08);
  glow *= (0.75 + warp * 0.5);

  // Muted near-white glow like MoonDev, with a cool blue tint rather
  // than a saturated brand colour. A bright brand aura washes out the
  // whole hero; a cool off-white reads as atmosphere.
  vec3 col = vec3(0.75, 0.88, 1.0);

  // Premultiplied alpha — keeps edges soft against dark background.
  float a = clamp(glow * 0.45, 0.0, 1.0);
  gl_FragColor = vec4(col * a, a);
}
`

export default function CursorAura() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(hover: none)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', {
      premultipliedAlpha: true,
      alpha: true,
      antialias: false,
    }) as WebGLRenderingContext | null
    if (!gl) return  // graceful no-op on ancient browsers

    // ─── compile + link shader program ──────────────────────────────
    const compile = (type: number, src: string): WebGLShader | null => {
      const sh = gl.createShader(type)
      if (!sh) return null
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('[CursorAura] shader compile failed:', gl.getShaderInfoLog(sh))
        gl.deleteShader(sh)
        return null
      }
      return sh
    }
    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return
    const prog = gl.createProgram()!
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('[CursorAura] link failed:', gl.getProgramInfoLog(prog))
      return
    }
    gl.useProgram(prog)

    // Fullscreen quad — two triangles covering clip space [-1,1].
    const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1])
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW)
    const posLoc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const uRes   = gl.getUniformLocation(prog, 'uResolution')
    const uMouse = gl.getUniformLocation(prog, 'uMouse')
    const uTime  = gl.getUniformLocation(prog, 'uTime')

    // Additive blending — layers brighten dark backgrounds nicely.
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    // ─── size & dpr ─────────────────────────────────────────────────
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2) // cap at 2 for perf
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    // ─── mouse tracking with lerp ───────────────────────────────────
    // Start off-screen so a first-load screenshot (or a user who hasn't
    // moved the mouse yet) doesn't show a bright blob parked in the
    // middle of the hero. The first mousemove jumps into place.
    let targetX = -9999
    let targetY = -9999
    let currentX = targetX
    let currentY = targetY
    let seen = false
    const onMove = (e: MouseEvent) => {
      if (!seen) {
        // First time we see the cursor, snap rather than lerp from
        // -9999 (which would trail across the whole viewport).
        currentX = targetX = e.clientX
        currentY = targetY = e.clientY
        seen = true
      } else {
        targetX = e.clientX
        targetY = e.clientY
      }
    }
    window.addEventListener('mousemove', onMove, { passive: true })

    // ─── RAF loop ───────────────────────────────────────────────────
    const start = performance.now()
    let rafId = 0
    const tick = () => {
      // Lerp eases the movement — matches MoonDev's trailing feel.
      currentX += (targetX - currentX) * 0.1
      currentY += (targetY - currentY) * 0.1
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      gl.uniform2f(uMouse, currentX * dpr, currentY * dpr)
      gl.uniform1f(uTime, (performance.now() - start) / 1000)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafId)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}
