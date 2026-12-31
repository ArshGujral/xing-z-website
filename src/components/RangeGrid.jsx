import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Box, ChevronLeft, ChevronRight } from 'lucide-react'
import Motor from './Motor.jsx'
import SectionHeading, { container } from './SectionHeading.jsx'
import { asset, external, pages, whatsappLink } from '../content/site.js'
import { countWord, useRanges } from '../ranges.js'
import { useGlassThumb } from '../useGlassThumb.js'

// The ranges stand in a row in depth, after motion.dev's FX fallback example: the product nearest the centre sharp,
// the others smaller and out of focus behind it. The row is tied to the page scroll: the section holds still while
// scrolling walks through every range (each rests a moment in focus), then the page carries on down.
// Dragging, arrows, names and #slug links move the page to the matching place, so the two never disagree.
const STEP = 55 // page scroll per range, in svh
const HOLD = 0.22 // share of each step at either end where a range rests in focus
// Where a product sits at 0, 1, 2 and 3 places from the centre: offset (in slot widths), scale, blur (px), opacity
const POSES = [
  { x: 0, s: 1, blur: 0, o: 1 },
  { x: 0.7, s: 0.8, blur: 3.5, o: 0.92 },
  { x: 1.26, s: 0.62, blur: 8, o: 0.55 },
  { x: 1.7, s: 0.48, blur: 13, o: 0 },
]
// How tall the biggest product stands in its slot, and where the floor line is (both % of the slot).
const FILL = 88
const FLOOR = 7
// Products shown at their real sizes relative to each other (height in the slot): the 996 exhaust and H frame are the
// biggest, Capcan the size of High-Speed, the pump smaller (its photo is wide, so it needs a lower height to read smaller).
const SIZE = { 'h-frame': 1, exhaust: 1, kit: 0.92, 110: 0.84, blower: 0.84, 'high-speed': 0.72, capcan: 0.72, pump: 0.48 }
const layer = 'absolute inset-0 block rounded-2xl outline-offset-4' // the clear tap target over each picture
const arrow = 'liquid-glass w-11 h-11 rounded-2xl flex items-center justify-center text-white hover:text-accent-hi transition-colors'

const configureHref = (category) =>
  category.productCode ? asset(`${pages.configurator}?code=${encodeURIComponent(category.productCode)}`) : null

function Picture({ category }) {
  const size = SIZE[category.family] ?? 0.85
  return (
    <>
      {/* A soft glow and a floor shadow so black housings read against the page; every product stands on one floor line */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_45%_at_50%_55%,rgba(34,151,132,0.16),transparent_70%)]" />
      {/* The drawing below brings its own shadow */}
      {category.image && (
        <div
          className="absolute left-1/2 -translate-x-1/2 h-6 rounded-[50%] bg-black/80 light:bg-black/20 blur-lg"
          style={{ width: `${size * 60}%`, bottom: `${FLOOR - 3}%` }}
        />
      )}
      {category.image ? (
        <img
          src={category.image}
          alt=""
          draggable="false"
          className="absolute left-1/2 -translate-x-1/2 w-auto max-w-none drop-shadow-[0_14px_22px_rgba(0,0,0,0.55)] light:drop-shadow-[0_12px_16px_rgba(20,60,52,0.22)]"
          style={{ height: `${size * FILL}%`, bottom: `${FLOOR}%` }}
        />
      ) : (
        <div className="absolute left-1/2 -translate-x-1/2 aspect-square" style={{ height: `${size * FILL}%`, bottom: `${FLOOR}%` }}>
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
  const trackRef = useRef(null)
  const namesRef = useRef(null)
  const thumbRef = useRef(null)
  const prevRef = useRef(null)
  const nextRef = useRef(null)
  // pos: the row's place in ranges (fractional while moving), following the page scroll.
  const m = useRef({ pos: 0, aim: null, at: 0, n })
  m.current.n = n

  // The page scroll that puts range i in focus (the middle of its resting spot). The first one stops a little further
  // in, past the part of the track that tucks under the heading, so the heading has cleared the nav bar.
  const scrollFor = (i) => {
    const track = trackRef.current
    if (!track || n < 2) return null
    const top = track.getBoundingClientRect().top + window.scrollY
    const tuck = -parseFloat(getComputedStyle(track).marginTop) || 0
    return top + Math.max(tuck, (Math.max(0, Math.min(n - 1, i)) / (n - 1)) * (track.offsetHeight - window.innerHeight))
  }
  const go = (i, instant) => {
    const y = scrollFor(i)
    if (y != null) window.scrollTo({ top: y, behavior: instant ? 'instant' : 'smooth' })
  }

  // Menu and footer links (#slug) scroll to their range in the row.
  useEffect(() => {
    const index = (hash) => ranges.findIndex((r) => `#${r.slug}` === hash)
    const onClick = (e) => {
      const link = e.target.closest?.('a[href^="#"]')
      const i = link ? index(link.getAttribute('href')) : -1
      if (i < 0) return
      e.preventDefault()
      history.replaceState(null, '', link.getAttribute('href'))
      go(i)
    }
    const i = index(window.location.hash)
    if (i >= 0) setTimeout(() => go(i, true), 60)
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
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
      // Where the page scroll puts the row: each range rests in focus for HOLD of its step at either end.
      const track = trackRef.current
      const r = track.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))) * (count - 1)
      const k0 = Math.min(count - 2, Math.floor(p))
      const f = Math.max(0, Math.min(1, (p - k0 - HOLD) / (1 - 2 * HOLD)))
      const goal = count < 2 ? 0 : k0 + f * f * (3 - 2 * f)
      s.pos = still ? goal : s.pos + (goal - s.pos) * (1 - Math.exp(-dt * 12))

      const to = s.aim ?? { x: Math.sin(t / 1700) * 0.15, y: Math.cos(t / 2300) * 0.1 }
      tilt.x += (to.x - tilt.x) * 0.08
      tilt.y += (to.y - tilt.y) * 0.08
      const slot = stage.querySelector('[data-card]')?.offsetWidth ?? 300
      const edge = (window.innerWidth + slot) / 2 // past this a product is off the side of the screen
      stage.querySelectorAll('[data-card]').forEach((card) => {
        const i = +card.dataset.card
        const d = i - s.pos
        const a = Math.min(3, Math.abs(d))
        const k = Math.min(2, Math.floor(a))
        const f = a - k
        const A = POSES[k]
        const B = POSES[k + 1]
        const mix = (key) => A[key] + (B[key] - A[key]) * f
        const o = mix('o')
        const x = mix('x') * slot
        card.style.transform = `translateX(calc(-50% + ${(Math.sign(d) * x).toFixed(1)}px)) scale(${mix('s').toFixed(4)})`
        card.style.filter = a < 0.02 ? 'none' : `blur(${mix('blur').toFixed(2)}px)`
        card.style.opacity = o.toFixed(3)
        card.style.zIndex = String(100 - Math.round(a * 10))
        card.style.visibility = o < 0.01 || x > edge ? 'hidden' : 'visible'
        if (still) return
        // Every product floats on its own beat, turns a little toward the centre, and leans to the pointer.
        const sway = card.firstElementChild
        const bob = Math.sin(t / 1100 + i * 1.7) * 5
        const near = 1 - Math.min(1, a) * 0.5
        sway.style.transform = `translateY(${bob.toFixed(2)}px) rotateY(${(tilt.x * 16 * near - d * 10).toFixed(2)}deg) rotateX(${(-tilt.y * 10 * near).toFixed(2)}deg)`
      })

      const nearest = Math.max(0, Math.min(count - 1, Math.round(s.pos)))
      if (nearest !== s.at) { s.at = nearest; setAt(nearest) }
      frame = requestAnimationFrame(tick)
    }

    // Dragging the row sideways (mouse or finger) moves the page, and so the row, by the same amount.
    // On phones the products sit nearly a screen apart, so there a short swipe is enough to reach the next one.
    const perRange = () => (window.innerHeight * STEP) / 100
    const spacing = () => Math.min((stage.querySelector('[data-card]')?.offsetWidth ?? 300) * POSES[1].x, window.innerWidth * 0.4)
    const onDown = (e) => {
      if (e.button) return
      s.dragged = false // a finger's swipe ends without a click, so the last one must not swallow this tap
      s.drag = { x: e.clientX, from: window.scrollY, moved: false, id: e.pointerId }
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
      if (g.moved) window.scrollTo({ top: g.from - (dx / spacing()) * perRange(), behavior: 'instant' })
    }
    const onUp = (e) => {
      const g = s.drag
      if (!g || e.pointerId !== g.id) return
      s.drag = null
      if (g.moved) s.dragged = true // swallow the click that ends a drag
    }
    const onCancel = () => { s.drag = null }
    const onLeave = () => { s.aim = null }
    const onWheel = (e) => { // a sideways trackpad swipe moves the row too
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      window.scrollBy({ top: (e.deltaX / spacing()) * perRange(), behavior: 'instant' })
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

  // The header's glass lens glides along the names to the range in focus.
  useGlassThumb(namesRef, thumbRef, at)

  // On phones the names sit in one sideways row: keep the current one in view (the row only, never the page).
  useEffect(() => {
    const row = namesRef.current
    const chip = row?.querySelector(`[data-index="${at}"]`)
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' })
  }, [at])

  // Arrow keys work from every control in the section. A product loses focus as it leaves the front, which would end
  // the walk after one step, so its focus passes to the arrow button.
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step || e.altKey || e.ctrlKey || e.metaKey) return // Alt+← is the browser's Back
    e.preventDefault()
    go(at + step)
    if (stageRef.current.contains(e.target)) (step > 0 ? nextRef : prevRef).current.focus({ preventScroll: true })
  }

  if (!n) return null
  const href = configureHref(front)

  return (
    <section id="range" className="pt-24 md:pt-28">
      {/* Above the track: the track's empty top (room for the nav bar) tucks up behind this heading's foot */}
      <div className={`${container} relative z-[1]`}>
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
      </div>

      {/* A tall track: while it passes, the carousel below it stays on screen and the scroll walks the ranges */}
      <div ref={trackRef} className="relative -mt-10 sm:-mt-14" style={{ height: `calc(100svh + ${(n - 1) * STEP}svh)` }}>
        {/* The room at the foot keeps every control clear of the floating WhatsApp button */}
        <div onKeyDown={onKeyDown} className="sticky top-0 h-[100svh] overflow-hidden flex flex-col pt-[calc(3.5rem+env(safe-area-inset-top))] sm:pt-[calc(4.5rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-20 [@media(max-height:460px)]:pb-4">
          {/* min-w-0: the one-row name list on phones must scroll inside, not widen the column */}
          <div className={`${container} w-full min-w-0 flex-1 min-h-0 flex flex-col justify-end sm:justify-center`}>
            {/* The stage takes all the height the text below it leaves, so the products are as big as the screen allows */}
            <div
              ref={stageRef}
              role="group"
              aria-roledescription="carousel"
              aria-label="Product ranges. Scroll, drag or use the arrow keys to move through them."
              className="relative flex-1 min-h-[7rem] max-h-[125vw] sm:max-h-[48svh] [perspective:1200px] touch-pan-y select-none cursor-grab active:cursor-grabbing"
            >
              {ranges.map((category, i) => {
                const far = Math.abs(i - at)
                const link = far === 0 ? configureHref(category) : null
                return (
                  <div
                    key={category.slug}
                    data-card={i}
                    aria-hidden={far > 1 ? 'true' : undefined}
                    className="absolute top-0 left-1/2 h-full aspect-[5/6] [transform-style:preserve-3d] will-change-transform"
                  >
                    {/* The picture stays put; only the clear layer over it changes, from "show this" to "configure" */}
                    <div className="relative w-full h-full pointer-events-none">
                      <Picture category={category} />
                    </div>
                    {link && (
                      <a href={link} draggable="false" aria-label={`Configure ${category.name} in 3D`} className={layer} />
                    )}
                    {far > 0 && (
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-label={`Show ${category.name}`}
                        tabIndex={far > 1 ? -1 : undefined}
                        className={layer}
                      />
                    )}
                  </div>
                )
              })}
            </div>

            {/* The front range's details. On phones and short windows the arrows stand either side of the name, which
                gives their row's height to the photo. */}
            <div className="mt-2 roomy:mt-6 text-center">
              <div className="mx-auto max-w-md roomy:max-w-xl grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] roomy:grid-cols-[1fr_2.75rem_auto_2.75rem_1fr] items-center gap-x-2 roomy:gap-x-4">
                <button
                  ref={prevRef}
                  type="button"
                  onClick={() => go(at - 1)}
                  aria-label="Previous range"
                  className={`${arrow} row-span-2 roomy:row-span-1 roomy:col-start-2`}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <p className="roomy:min-w-[4.5rem] text-white/60 text-xs font-medium uppercase tracking-[0.18em]">
                  {String(at + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                </p>
                <button
                  ref={nextRef}
                  type="button"
                  onClick={() => go(at + 1)}
                  aria-label="Next range"
                  className={`${arrow} row-span-2 roomy:row-span-1 col-start-3 roomy:col-start-4`}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <h3
                  key={front.slug}
                  aria-live="polite"
                  className="col-start-2 roomy:col-span-full roomy:mt-2 text-white text-[1.375rem] sm:text-3xl leading-tight text-balance font-medium tracking-[-0.02em] animate-[range-in_.3s_ease_both]"
                >
                  {front.name}
                </h3>
              </div>
              {/* Two lines held on phones, so the photo doesn't change size with the length of the text */}
              <p key={`${front.slug}-use`} className="mx-auto mt-2 max-w-xl min-h-[2.9rem] sm:min-h-0 text-white/60 text-sm sm:text-base leading-relaxed [@media(max-height:720px)]:hidden animate-[range-in_.3s_.04s_ease_both]">
                {front.use}
              </p>
              <div className="mt-3 sm:mt-5 flex flex-wrap justify-center gap-2 sm:gap-3">
                <a
                  href={whatsappLink(`Hi Xing-Z, please share prices for your ${front.name.toLowerCase()}.`)}
                  {...external}
                  className="btn btn-primary"
                >
                  Get prices on WhatsApp
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                {href && (
                  <a href={href} aria-label="Configure in 3D" className="btn btn-glass liquid-glass">
                    <Box className="w-4 h-4" />
                    <span><span className="hidden sm:inline">Configure in </span>3D</span>
                  </a>
                )}
              </div>
            </div>

            {/* Every range by name on the header's metal rail; the glass lens slides to the one in focus. On phones it
                stops short of the WhatsApp button, which floats on the same line. */}
            <div className="mt-4 sm:mt-6 mr-14 sm:mr-0 flex sm:justify-center [@media(max-height:460px)]:hidden">
              <div
                ref={namesRef}
                className="metal-rail relative flex max-w-full gap-0.5 p-1 rounded-[14px] overflow-x-auto [scrollbar-width:none]"
              >
                <span ref={thumbRef} aria-hidden="true" className="glass-thumb absolute left-0 top-1 bottom-1 rounded-[10px] pointer-events-none" />
                {ranges.map((category, i) => (
                  <button
                    key={category.slug}
                    type="button"
                    data-index={i}
                    data-active={i === at}
                    onClick={() => go(i)}
                    aria-pressed={i === at}
                    className="metal-seg relative z-[1] flex-none h-11 sm:h-8 px-3 rounded-[10px] text-[0.7rem] font-semibold uppercase tracking-[0.12em] whitespace-nowrap"
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
