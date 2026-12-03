import { useEffect } from 'react'
import { gsap, useGSAP, CustomEase } from './gsap.js'

// The header rail's glass lens, shared with the range names under the product carousel.
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The glide: eases off the mark, travels, and lands with about 1% of overshoot. Overshoot scales with distance,
// so anything bigger throws the thumb past the rail's ends on long hops; the springiness lives in the squeeze.
const GLASS_GLIDE = CustomEase.create('glassGlide', 'M0,0 C0.32,0 0.22,1.02 0.62,1.01 0.8,1.003 0.9,1 1,1')

// Slide one glass thumb under the active segment, like Apple's Liquid Glass switch: it squeezes as it sets off,
// glides with a soft spring overshoot, and fades away when no segment is active.
export function useGlassThumb(railRef, thumbRef, activeHref) {
  const place = (animate) => {
    const thumb = thumbRef.current
    const seg = railRef.current?.querySelector('[data-active="true"]')
    if (!thumb) return
    if (!seg) {
      gsap.to(thumb, { autoAlpha: 0, scale: 0.9, duration: animate ? 0.3 : 0, ease: 'power2.out', overwrite: 'auto' })
      return
    }
    // Measured on screen: each segment sits in its own positioned wrapper, so offsetLeft would read 0.
    // A rail that scrolls sideways (the range names on phones) carries the thumb with its content: add its scroll.
    const rail = railRef.current
    const target = { x: seg.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft, width: seg.offsetWidth }
    const hidden = Number(gsap.getProperty(thumb, 'opacity')) < 0.05
    if (!animate || reducedMotion()) {
      gsap.set(thumb, { ...target, autoAlpha: 1, scale: 1, scaleX: 1, scaleY: 1 })
      return
    }
    if (hidden) {
      // First appearance: grow in place rather than sliding from wherever it last was.
      gsap.set(thumb, { ...target, scale: 0.85 })
      gsap.to(thumb, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2)', overwrite: 'auto' })
      return
    }
    gsap.to(thumb, { ...target, duration: 0.5, ease: GLASS_GLIDE, overwrite: 'auto' })
    gsap
      .timeline()
      .to(thumb, { scaleY: 0.86, scaleX: 1.06, duration: 0.18, ease: 'power2.out' })
      .to(thumb, { scaleY: 1, scaleX: 1, duration: 0.6, ease: 'elastic.out(1, 0.5)' })
  }

  useGSAP(() => place(true), { dependencies: [activeHref] })

  // Segments change width with the font load and the breakpoints; keep the thumb under its segment.
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const resize = new ResizeObserver(() => place(false))
    resize.observe(rail)
    return () => resize.disconnect()
  }, [])
}
