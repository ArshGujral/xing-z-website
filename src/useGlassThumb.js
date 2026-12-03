import { useEffect, useRef } from 'react'
import { gsap, useGSAP, CustomEase } from './gsap.js'

// The header rail's glass lens, shared with the range names under the product carousel.
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The glide: eases off the mark, travels, and lands with about 1% of overshoot. Overshoot scales with distance,
// so anything bigger throws the thumb past the rail's ends on long hops; the springiness lives in the squeeze.
const GLASS_GLIDE = CustomEase.create('glassGlide', 'M0,0 C0.32,0 0.22,1.02 0.62,1.01 0.8,1.003 0.9,1 1,1')

// Liquid Glass, after iOS: while the lens travels it swells, magnifies the labels under it and bends them at its rim
// with a colour fringe, then settles back to a plain glass pill. Safari can't distort what lies behind an element
// (no SVG filters in backdrop-filter), so the lens draws its own copy of the rail's labels, kept aligned with the rail
// and magnified around the lens centre. The copy carries the rail's own surface too, under a tint that is the
// selection's colour at rest and clears while the lens travels, so on the move it reads as clear glass over the bar.
const MAG = 1.22 // magnification at full swell

function buildLens(rail, thumb) {
  let copy = thumb.querySelector('.glass-lens-copy')
  if (!copy) {
    copy = document.createElement('div')
    copy.className = 'glass-lens-copy'
    thumb.append(copy)
  }
  const box = rail.getBoundingClientRect()
  copy.replaceChildren()
  copy.style.width = `${rail.scrollWidth}px`
  copy.style.height = `${rail.offsetHeight}px`
  copy.style.top = `${-thumb.offsetTop}px`
  const surface = getComputedStyle(rail)
  copy.style.backgroundColor = surface.backgroundColor
  copy.style.backgroundImage = surface.backgroundImage
  const tint = document.createElement('span')
  tint.className = 'glass-lens-tint'
  tint.style.backgroundImage = getComputedStyle(thumb).backgroundImage
  const labels = document.createElement('span')
  labels.className = 'glass-lens-labels'
  copy.append(tint, labels)
  rail.querySelectorAll('.metal-seg').forEach((seg) => {
    if (thumb.contains(seg)) return
    const r = seg.getBoundingClientRect()
    const c = document.createElement('span')
    c.className = seg.className
    c.innerHTML = seg.innerHTML
    c.dataset.active = seg.dataset.active
    c.style.cssText = `position:absolute;display:flex;align-items:center;justify-content:center;left:${r.left - box.left + rail.scrollLeft}px;top:${r.top - box.top}px;width:${r.width}px;height:${r.height}px;transition:none`
    labels.append(c)
  })
  return copy
}

// Keeps the lens's copy of the labels lined up with the rail and magnified by the current swell (lens.m).
function syncLens(rail, thumb, lens) {
  const copy = thumb.querySelector('.glass-lens-copy')
  if (!copy) return
  const x = Number(gsap.getProperty(thumb, 'x'))
  const w = thumb.offsetWidth
  const k = Math.max(0, (lens.m - 1) / (MAG - 1)) // 0 at rest, 1 at full swell
  copy.style.transformOrigin = `${x + w / 2}px ${thumb.offsetTop + thumb.offsetHeight / 2}px`
  const tint = copy.querySelector('.glass-lens-tint')
  if (tint) {
    tint.style.left = `${x}px`
    tint.style.top = `${thumb.offsetTop}px`
    tint.style.width = `${w}px`
    tint.style.height = `${thumb.offsetHeight}px`
  }
  copy.style.transform = `translateX(${-x}px) scale(${lens.m})`
  copy.querySelector('.glass-lens-labels').style.filter = k > 0.02
    ? `drop-shadow(${(-1.4 * k).toFixed(2)}px 0 rgba(255,40,110,${(0.6 * k).toFixed(2)})) drop-shadow(${(1.4 * k).toFixed(2)}px 0 rgba(30,150,255,${(0.6 * k).toFixed(2)}))`
    : 'none'
  thumb.style.setProperty('--lens', k.toFixed(3))
}

// Slide one glass lens under the active segment, like Apple's Liquid Glass switch: it swells and magnifies as it sets
// off, glides with a soft spring overshoot, settles back, and fades away when no segment is active.
export function useGlassThumb(railRef, thumbRef, activeHref) {
  const lens = useRef({ m: 1 })

  const place = (animate) => {
    const thumb = thumbRef.current
    const rail = railRef.current
    // Skip the lens's own copies of the labels, which carry data-active too.
    const seg = rail && [...rail.querySelectorAll('[data-active="true"]')].find((el) => !thumb?.contains(el))
    if (!thumb) return
    if (!seg) {
      gsap.to(thumb, { autoAlpha: 0, scale: 0.9, duration: animate ? 0.3 : 0, ease: 'power2.out', overwrite: 'auto' })
      return
    }
    // Measured on screen: each segment sits in its own positioned wrapper, so offsetLeft would read 0.
    // A rail that scrolls sideways (the range names on phones) carries the thumb with its content: add its scroll.
    const target = { x: seg.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft, width: seg.offsetWidth }
    const hidden = Number(gsap.getProperty(thumb, 'opacity')) < 0.05
    const sync = () => syncLens(rail, thumb, lens.current)
    if (!animate || reducedMotion()) {
      gsap.set(thumb, { ...target, autoAlpha: 1, scale: 1, scaleX: 1, scaleY: 1 })
      lens.current.m = 1
      buildLens(rail, thumb)
      sync()
      return
    }
    if (hidden) {
      // First appearance: grow in place rather than sliding from wherever it last was.
      gsap.set(thumb, { ...target, scale: 0.85 })
      buildLens(rail, thumb)
      sync()
      gsap.to(thumb, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2)', overwrite: 'auto' })
      return
    }
    buildLens(rail, thumb)
    gsap.to(thumb, { ...target, duration: 0.55, ease: GLASS_GLIDE, overwrite: 'auto', onUpdate: sync })
    gsap
      .timeline()
      .to(thumb, { scaleY: 1.24, scaleX: 1.12, duration: 0.2, ease: 'power2.out' })
      .to(thumb, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' })
    gsap
      .timeline({ onUpdate: sync })
      .to(lens.current, { m: MAG, duration: 0.2, ease: 'power2.out' })
      .to(lens.current, { m: 1, duration: 0.55, delay: 0.1, ease: 'power3.inOut' })
  }

  useGSAP(() => place(true), { dependencies: [activeHref] })

  // Segments change width with the font load, the breakpoints and the catalogue; keep the lens under its segment.
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const resize = new ResizeObserver(() => place(false))
    resize.observe(rail)
    return () => resize.disconnect()
  }, [])
}
