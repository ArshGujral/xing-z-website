import { gsap, useGSAP, ScrollTrigger } from './gsap.js'

// Fade content up as it scrolls into view. Mark an element with data-reveal to reveal it whole, or
// data-reveal="stagger" to reveal its children one after another (cards in a grid).
// Hiding is a CSS class (index.css), so cards that re-render (the catalogue replacing the fallback ranges)
// stay hidden until their turn. Anything already on screen at load, and everything under reduced motion, is left alone.
const START = 'top 88%'

function play(el) {
  if (!el.classList.contains('reveal-pending')) return
  const items = el.dataset.reveal === 'stagger' ? el.children : el
  el.classList.remove('reveal-pending')
  gsap.from(items, {
    autoAlpha: 0,
    y: 28,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.08,
    clearProps: 'opacity,visibility,transform',
  })
}

/** @param {{ current: HTMLElement | null }} scope */
export function useScrollReveal(scope) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const fold = window.innerHeight * 0.92
        const targets = gsap.utils
          .toArray('[data-reveal]', scope.current)
          .filter((el) => el.getBoundingClientRect().top > fold)

        for (const el of targets) {
          el.classList.add('reveal-pending')
          // onLeave too: a jump past the element (a #link, restored scroll) must not leave it hidden.
          ScrollTrigger.create({ trigger: el, start: START, once: true, onEnter: () => play(el), onLeave: () => play(el) })
        }
        // The catalogue loads after first paint and can change the page height: re-measure the triggers when it does.
        let lastHeight = scope.current.offsetHeight
        const resize = new ResizeObserver(() => {
          const height = scope.current?.offsetHeight
          if (height && height !== lastHeight) {
            lastHeight = height
            ScrollTrigger.refresh()
          }
        })
        resize.observe(scope.current)
        // Keyboard focus can land in a section before it scrolls into view: show it at once, never focus something hidden.
        const onFocus = (e) => {
          const el = e.target.closest?.('.reveal-pending')
          if (el) {
            el.classList.remove('reveal-pending')
            gsap.set(el.dataset.reveal === 'stagger' ? el.children : el, { clearProps: 'opacity,visibility,transform' })
          }
        }
        scope.current.addEventListener('focusin', onFocus)
        return () => {
          scope.current?.removeEventListener('focusin', onFocus)
          resize.disconnect()
          targets.forEach((el) => el.classList.remove('reveal-pending'))
        }
      })
      return () => mm.revert()
    },
    { scope },
  )
}
