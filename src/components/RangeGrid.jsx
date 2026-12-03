import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Box, ChevronLeft, ChevronRight } from 'lucide-react'
import Motor from './Motor.jsx'
import SectionHeading, { container } from './SectionHeading.jsx'
import { asset, external, pages, whatsappLink } from '../content/site.js'
import { countWord, useRanges } from '../ranges.js'

// The ranges stand in a row in depth, after two motion.dev examples: FX fallback (the product nearest the centre sharp,
// the others smaller and out of focus behind it) and Carousel free scroll (drag, swipe or trackpad-scroll the row and it
// glides on and slows to a stop where it lands, with no snapping). Arrows and names glide to one range exactly.
const CARD = 'min(21rem,64vw)'
// Where a product sits at 0, 1, 2 and 3 places from the centre: offset (in slot widths), scale, blur (px), opacity
const POSES = [
  { x: 0, s: 1, blur: 0, o: 1 },
  { x: 0.98, s: 0.8, blur: 3.5, o: 0.92 },
  { x: 1.78, s: 0.62, blur: 8, o: 0.55 },
  { x: 2.4, s: 0.48, blur: 13, o: 0 },
]
// Products shown at their real sizes relative to each other (height in the slot): the 996 exhaust and H frame are the
// biggest, Capcan the size of High-Speed, the pump smaller (its photo is wide, so it needs a lower height to read smaller).
const SIZE = { 'h-frame': 1, exhaust: 1, kit: 0.92, 110: 0.84, blower: 0.84, 'high-speed': 0.72, capcan: 0.72, pump: 0.48 }
const arrow = 'liquid-glass w-11 h-11 rounded-2xl flex items-center justify-center text-white hover:text-accent-hi transition-colors'

const configureHref = (category) =>
  category.productCode ? asset(`${pages.configurator}?code=${encodeURIComponent(category.productCode)}`) : null
const wrap = (d, n) => ((((d + n / 2) % n) + n) % n) - n / 2 // into [-n/2, n/2)

function Picture({ category }) {
  const size = SIZE[category.family] ?? 0.85
  return (
    <>
      {/* A soft glow and a floor shadow so black housings read against the page; every product stands on one floor line */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_45%_at_50%_55%,rgba(34,151,132,0.16),transparent_70%)]" />
      <div
        className="absolute left-1/2 bottom-[7%] -translate-x-1/2 h-6 rounded-[50%] bg-black/80 light:bg-black/20 blur-lg"
        style={{ width: `${size * 60}%` }}
      />
      {category.image ? (
        <img
          src={category.image}
          alt=""
          draggable="false"
          className="absolute left-1/2 bottom-[10%] -translate-x-1/2 w-auto max-w-none drop-shadow-[0_14px_22px_rgba(0,0,0,0.55)] light:drop-shadow-[0_12px_16px_rgba(70,40,20,0.22)]"
          style={{ height: `${size * 82}%` }}
        />
      ) : (
        <div className="absolute left-1/2 bottom-[10%] -translate-x-1/2 aspect-square" style={{ height: `${size * 82}%` }}>
          <Motor {...category.motor} className="w-full h-full" />
        </div>
      )}
    </>
  )
}

export default function RangeGrid() {
  const ranges = useRanges()
  const n = ranges.length
  const [at, setAt] = useState(0) // the range nearest the centre
  const front = ranges[Math.min(at, n - 1)] ?? ranges[0]
  const stageRef = useRef(null)
  // The row's motion: pos is in places (fractional while moving), never wrapped, so it can glide round and round.
  const m = useRef({ pos: 0, vel: 0, target: null, drag: null, aim: null, at: 0, n })
  m.current.n = n

  const go = (i) => {
    const s = m.current
    const base = Math.round(s.target ?? s.pos)
    s.target = base + Math.round(wrap(i - base, n))
    s.drag = null
  }

  // Menu and footer links (#slug) bring their range to the centre.
  useEffect(() => {
    const pick = (hash) => {
      const i = ranges.findIndex((r) => `#${r.slug}` === hash)
      if (i >= 0) go(i)
    }
    const onHash = () => pick(window.location.hash)
    const onClick = (e) => {
      const link = e.target.closest?.('a[href^="#"]')
      if (link) pick(link.getAttribute('href'))
    }
    onHash()
    window.addEventListener('hashchange', onHash)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('hashchange', onHash)
      document.removeEventListener('click', onClick)
    }
  }, [ranges]) // eslint-disable-line react-hooks/exhaustive-deps

  // One frame loop places every product, glides the row, and keeps each product floating and leaning to the pointer.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = m.current
    let frame = 0
    let last = 0
    const tilt = { x: 0, y: 0 }

    const tick = (t) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 1 / 60)
      last = t
      const count = s.n
      if (!count) { frame = requestAnimationFrame(tick); return }
      if (s.drag) {
        // follows the pointer (set in the move handler)
      } else if (s.target != null) {
        if (still) { s.pos = s.target; s.vel = 0 } else {
          for (let h = 0; h < dt; h += 1 / 240) { // spring: 140 stiffness, 24 damping
            s.vel += (140 * (s.target - s.pos) - 24 * s.vel) / 240
            s.pos += s.vel / 240
          }
        }
        if (Math.abs(s.target - s.pos) < 0.001 && Math.abs(s.vel) < 0.01) { s.pos = s.target; s.vel = 0; s.target = null }
      } else if (s.vel) { // free scroll: glides on and slows to a stop, no snapping
        s.pos += s.vel * dt
        s.vel *= Math.exp(-dt * 2.4)
        if (Math.abs(s.vel) < 0.02) s.vel = 0
      }

      const to = s.aim ?? { x: Math.sin(t / 1700) * 0.15, y: Math.cos(t / 2300) * 0.1 }
      tilt.x += (to.x - tilt.x) * 0.08
      tilt.y += (to.y - tilt.y) * 0.08
      const slot = stage.querySelector('[data-card]')?.offsetWidth ?? 300
      stage.querySelectorAll('[data-card]').forEach((card) => {
        const i = +card.dataset.card
        const d = wrap(i - s.pos, count)
        const a = Math.min(3, Math.abs(d))
        const k = Math.min(2, Math.floor(a))
        const f = a - k
        const A = POSES[k]
        const B = POSES[k + 1]
        const mix = (key) => A[key] + (B[key] - A[key]) * f
        const o = mix('o')
        card.style.transform = `translateX(${(Math.sign(d) * mix('x') * slot).toFixed(1)}px) scale(${mix('s').toFixed(4)})`
        card.style.filter = a < 0.02 ? 'none' : `blur(${mix('blur').toFixed(2)}px)`
        card.style.opacity = o.toFixed(3)
        card.style.zIndex = String(100 - Math.round(a * 10))
        card.style.visibility = o < 0.01 ? 'hidden' : 'visible'
        if (still) return
        // Every product floats on its own beat, turns a little toward the centre, and leans to the pointer.
        const sway = card.firstElementChild
        const bob = Math.sin(t / 1100 + i * 1.7) * 5
        const near = 1 - Math.min(1, a) * 0.5
        sway.style.transform = `translateY(${bob.toFixed(2)}px) rotateY(${(tilt.x * 16 * near - d * 10).toFixed(2)}deg) rotateX(${(-tilt.y * 10 * near).toFixed(2)}deg)`
      })

      const nearest = ((Math.round(s.pos) % count) + count) % count
      if (nearest !== s.at) { s.at = nearest; setAt(nearest) }
      frame = requestAnimationFrame(tick)
    }

    // Free scroll: drag with a mouse or finger. Vertical swipes still scroll the page (touch-action: pan-y).
    const spacing = () => (stage.querySelector('[data-card]')?.offsetWidth ?? 300) * POSES[1].x
    const onDown = (e) => {
      if (e.button) return
      s.drag = { x: e.clientX, from: s.pos, moved: false, id: e.pointerId, trail: [{ t: e.timeStamp, x: e.clientX }] }
      s.target = null
      s.vel = 0
    }
    const onMove = (e) => {
      if (e.pointerType === 'mouse') {
        const r = stage.getBoundingClientRect()
        s.aim = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 }
      }
      const g = s.drag
      if (!g || e.pointerId !== g.id) return
      const dx = e.clientX - g.x
      if (!g.moved && Math.abs(dx) > 5) { g.moved = true; stage.setPointerCapture(e.pointerId) }
      if (!g.moved) return
      s.pos = g.from - dx / spacing()
      g.trail.push({ t: e.timeStamp, x: e.clientX })
      if (g.trail.length > 6) g.trail.shift()
    }
    const onUp = (e) => {
      const g = s.drag
      if (!g || e.pointerId !== g.id) return
      s.drag = null
      if (!g.moved) return
      s.dragged = true // swallow the click that ends a drag
      const a = g.trail[0]
      const b = g.trail[g.trail.length - 1]
      const span = (b.t - a.t) / 1000
      s.vel = still || span <= 0 || e.timeStamp - b.t > 80 ? 0 : -((b.x - a.x) / span) / spacing()
    }
    const onCancel = () => { s.drag = null }
    const onLeave = () => { s.aim = null }
    const onWheel = (e) => { // sideways trackpad scrolls move the row; up and down still scroll the page
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      s.target = null
      s.vel = 0
      s.pos += e.deltaX / spacing()
    }
    const onClickCapture = (e) => {
      if (s.dragged) { e.preventDefault(); e.stopPropagation(); s.dragged = false }
    }

    // The loop runs only while the row is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      last = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(tick)
    })
    seen.observe(stage)
    frame = requestAnimationFrame(tick) // place everything once straight away
    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerup', onUp)
    stage.addEventListener('pointercancel', onCancel)
    stage.addEventListener('pointerleave', onLeave)
    stage.addEventListener('wheel', onWheel, { passive: false })
    stage.addEventListener('click', onClickCapture, true)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onCancel)
      stage.removeEventListener('pointerleave', onLeave)
      stage.removeEventListener('wheel', onWheel)
      stage.removeEventListener('click', onClickCapture, true)
    }
  }, [])

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1) }
  }

  if (!n) return null
  const href = configureHref(front)

  return (
    <section id="range" className="pt-24 pb-20 md:py-28 overflow-hidden">
      <div className={container}>
        <div data-reveal="stagger" className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <SectionHeading
            eyebrow="The range"
            title={`${countWord(n)} product line${n === 1 ? '' : 's'}.`}
            muted="One standard of build."
            intro="From high-speed motors to submersible pumps. Pick a category and we'll send models, sizes and prices on WhatsApp."
          />
          <a
            href={whatsappLink('Hi Xing-Z, please send me your full catalogue.')}
            {...external}
            className="btn btn-glass liquid-glass self-start md:self-auto"
          >
            Get the catalogue
          </a>
        </div>

        <div data-reveal className="mt-12 md:mt-14">
          <div
            ref={stageRef}
            role="group"
            aria-roledescription="carousel"
            aria-label="Product ranges. Drag or use the arrow keys to move through them."
            onKeyDown={onKeyDown}
            className="relative mx-auto [perspective:1200px] touch-pan-y select-none cursor-grab active:cursor-grabbing"
            style={{ height: `calc(${CARD} * 1.2)` }}
          >
            {/* Anchors for the menu's and footer's #slug links */}
            {ranges.map((r) => (
              <span key={r.slug} id={r.slug} className="absolute top-0 scroll-mt-28" aria-hidden="true" />
            ))}

            {ranges.map((category, i) => {
              const far = Math.abs(Math.round(wrap(i - at, n)))
              const isFront = far === 0
              const link = isFront ? configureHref(category) : null
              const Tag = isFront ? (link ? 'a' : 'div') : 'button'
              return (
                <Tag
                  key={category.slug}
                  data-card={i}
                  {...(Tag === 'a' ? { href: link, draggable: 'false', 'aria-label': `Configure ${category.name} in 3D` } : {})}
                  {...(Tag === 'button' ? { type: 'button', onClick: () => go(i), 'aria-label': `Show ${category.name}` } : {})}
                  tabIndex={far > 1 ? -1 : undefined}
                  aria-hidden={far > 1 ? 'true' : undefined}
                  className="absolute top-0 block rounded-2xl outline-offset-4 [transform-style:preserve-3d] will-change-transform"
                  style={{ width: CARD, left: `calc(50% - ${CARD} / 2)`, aspectRatio: '5 / 6' }}
                >
                  <div className="relative w-full h-full">
                    <Picture category={category} />
                  </div>
                </Tag>
              )
            })}
          </div>

          {/* The front range's details */}
          <div className="mt-8 text-center max-w-xl mx-auto">
            <div className="flex items-center justify-center gap-4">
              <button type="button" onClick={() => go(at - 1)} aria-label="Previous range" className={arrow}>
                <ChevronLeft className="w-5 h-5" />
              </button>
              <p className="min-w-[4.5rem] text-white/60 text-xs font-medium uppercase tracking-[0.18em]">
                {String(at + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
              </p>
              <button type="button" onClick={() => go(at + 1)} aria-label="Next range" className={arrow}>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <h3 key={front.slug} aria-live="polite" className="mt-2 text-white text-2xl sm:text-3xl font-medium tracking-[-0.02em] animate-[range-in_.3s_ease_both]">
              {front.name}
            </h3>
            <p key={`${front.slug}-use`} className="mt-2 text-white/60 text-sm sm:text-base leading-relaxed animate-[range-in_.3s_.04s_ease_both]">
              {front.use}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={whatsappLink(`Hi Xing-Z, please share prices for your ${front.name.toLowerCase()}.`)}
                {...external}
                className="btn btn-primary"
              >
                Get prices on WhatsApp
                <ArrowUpRight className="w-4 h-4" />
              </a>
              {href && (
                <a href={href} className="btn btn-glass liquid-glass">
                  <Box className="w-4 h-4" />
                  Configure in 3D
                </a>
              )}
            </div>
          </div>

          {/* Every range by name, so none is more than one tap away */}
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {ranges.map((category, i) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => go(i)}
                aria-pressed={i === at}
                className={`min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-colors ${
                  i === at ? 'bg-white text-page' : 'liquid-glass text-white/70 hover:text-white'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
