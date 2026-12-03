import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Box, ChevronLeft, ChevronRight } from 'lucide-react'
import Motor from './Motor.jsx'
import SectionHeading, { container } from './SectionHeading.jsx'
import { asset, external, pages, whatsappLink } from '../content/site.js'
import { countWord, useRanges } from '../ranges.js'

// After motion.dev's FX fallback example: the ranges stand in depth, the chosen one sharp in front and the others
// smaller and out of focus behind it (CSS blur, the example's fallback look). The front card sways a little in 3D.
const CARD = 'min(19rem,62vw)'
const POSES = [
  { x: 0, s: 1, blur: 0, o: 1 },
  { x: 66, s: 0.74, blur: 5, o: 0.9 },
  { x: 112, s: 0.54, blur: 10, o: 0.45 },
]
const HIDDEN = { x: 130, s: 0.4, blur: 14, o: 0 }
const arrow = 'liquid-glass w-11 h-11 rounded-2xl flex items-center justify-center text-white hover:text-accent-hi transition-colors'

const configureHref = (category) =>
  category.productCode ? asset(`${pages.configurator}?code=${encodeURIComponent(category.productCode)}`) : null

function Picture({ category }) {
  return category.image ? (
    <>
      {/* Spotlight and floor shadow so black housings read against the card */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_50%_45%,rgba(255,226,206,0.13),transparent_70%)]" />
      <div className="absolute left-1/2 bottom-[9%] -translate-x-1/2 w-1/2 h-5 rounded-[50%] bg-black/80 light:bg-black/25 blur-md" />
      <img
        src={category.image}
        alt=""
        draggable="false"
        className="absolute inset-0 w-full h-full object-contain px-6 pt-8 pb-7 drop-shadow-[0_14px_22px_rgba(0,0,0,0.55)] light:drop-shadow-[0_12px_16px_rgba(70,40,20,0.22)]"
      />
    </>
  ) : (
    <Motor {...category.motor} className="absolute inset-0 w-full h-full p-7" />
  )
}

export default function RangeGrid() {
  const ranges = useRanges()
  const n = ranges.length
  const [active, setActive] = useState(0)
  const at = n ? ((active % n) + n) % n : 0
  const front = ranges[at]
  const go = (i) => setActive(((i % n) + n) % n)
  const stageRef = useRef(null)

  // Menu and footer links (#slug) bring their range to the front.
  useEffect(() => {
    const pick = (hash) => {
      const i = ranges.findIndex((r) => `#${r.slug}` === hash)
      if (i >= 0) setActive(i)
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
  }, [ranges])

  // The front card leans toward the pointer, and drifts gently when the pointer is elsewhere.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let aim = null
    const now = { x: 0, y: 0 }
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return
      const r = stage.getBoundingClientRect()
      aim = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 }
    }
    const onLeave = () => { aim = null }
    const tick = (t) => {
      const to = aim ?? { x: Math.sin(t / 1700) * 0.18, y: Math.cos(t / 2300) * 0.12 }
      now.x += (to.x - now.x) * 0.08
      now.y += (to.y - now.y) * 0.08
      const card = stage.querySelector('[data-front] [data-sway]')
      if (card) card.style.transform = `rotateY(${(now.x * 14).toFixed(2)}deg) rotateX(${(-now.y * 10).toFixed(2)}deg)`
      frame = requestAnimationFrame(tick)
    }
    // Only while the stage is on screen
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(tick)
    })
    seen.observe(stage)
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerleave', onLeave)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  // Swipe on touch screens; a short tap still reaches the card under the finger.
  const swipe = useRef(null)
  const onPointerDown = (e) => { swipe.current = e.pointerType === 'mouse' ? null : e.clientX }
  const onPointerUp = (e) => {
    if (swipe.current == null) return
    const dx = e.clientX - swipe.current
    swipe.current = null
    if (Math.abs(dx) > 40) go(at + (dx < 0 ? 1 : -1))
  }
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
            aria-label="Product ranges"
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            className="relative mx-auto [perspective:1200px] touch-pan-y select-none"
            style={{ height: `calc(${CARD} * 1.2)` }}
          >
            {/* Anchors for the menu's and footer's #slug links */}
            {ranges.map((r) => (
              <span key={r.slug} id={r.slug} className="absolute top-0 scroll-mt-28" aria-hidden="true" />
            ))}

            {ranges.map((category, i) => {
              let d = i - at
              if (d > n / 2) d -= n
              if (d < -n / 2) d += n
              const far = Math.abs(d)
              const pose = POSES[far] ?? HIDDEN
              const isFront = d === 0
              const link = isFront ? configureHref(category) : null
              const Tag = isFront ? (link ? 'a' : 'div') : 'button'
              return (
                <Tag
                  key={category.slug}
                  {...(isFront ? { 'data-front': '' } : {})}
                  {...(Tag === 'a' ? { href: link, 'aria-label': `Configure ${category.name} in 3D` } : {})}
                  {...(Tag === 'button' ? { type: 'button', onClick: () => go(i), 'aria-label': `Show ${category.name}` } : {})}
                  tabIndex={far > 1 ? -1 : undefined}
                  aria-hidden={far > 1 ? 'true' : undefined}
                  className="absolute top-0 block rounded-2xl outline-offset-4 transition-[transform,filter,opacity] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:duration-0"
                  style={{
                    width: CARD,
                    left: `calc(50% - ${CARD} / 2)`,
                    aspectRatio: '5 / 6',
                    transform: `translateX(${Math.sign(d) * pose.x}%) scale(${pose.s})`,
                    filter: pose.blur ? `blur(${pose.blur}px)` : 'none',
                    opacity: pose.o,
                    zIndex: 10 - far,
                    pointerEvents: pose.o ? undefined : 'none',
                  }}
                >
                  <div
                    data-sway
                    className={`relative w-full h-full rounded-2xl overflow-hidden border bg-page-2 bg-[radial-gradient(ellipse_at_50%_62%,rgba(34,151,132,0.22),transparent_65%)] transition-[box-shadow,border-color] duration-700 ${
                      isFront
                        ? 'border-white/25 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] light:shadow-[0_30px_50px_-24px_rgb(20_60_55/0.35)]'
                        : 'border-white/10'
                    }`}
                  >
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
            <h3 key={front.slug} aria-live="polite" className="mt-2 text-white text-2xl sm:text-3xl font-medium tracking-[-0.02em] animate-[range-in_.5s_ease_both]">
              {front.name}
            </h3>
            <p key={`${front.slug}-use`} className="mt-2 text-white/60 text-sm sm:text-base leading-relaxed animate-[range-in_.5s_.05s_ease_both]">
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
