import { useEffect, useRef } from 'react'

// A tab bar with a curved notch, after the classic "liquid notch" tab bar: the bar dips under the chosen item, the
// item's label lifts out of the bar into a floating pill that sits in the dip, and on a change the dip flows across
// on a spring, stretching wider and shallower while it moves, as a wave would.
//
// The rail holds an <svg data-notch-bar><path/></svg>, a <span data-notch-pill/> and the items ([data-index]); the
// geometry below matches the classes in RangeGrid (the bar's top at TOP, the pill PILL_H tall centred on it).
export const NOTCH = { TOP: 20, PILL_H: 36, GAP: 6, CURVE: 12, RADIUS: 14 }

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The bar's outline: a rounded rectangle whose top edge dips around the pill (centre cx, pill width w). stretch widens
// the dip and squash makes it shallower, both while it travels.
function barPath(width, height, cx, w, stretch, squash) {
  const { TOP: t, PILL_H, GAP, CURVE: c, RADIUS: r } = NOTCH
  const half = w / 2 + GAP + stretch / 2
  const depth = (PILL_H / 2 + GAP) * squash
  const bottom = height - 2
  const left = Math.max(r + c, cx - half)
  const right = Math.min(width - r - c, cx + half)
  return [
    `M ${r} ${t}`,
    `L ${left - c} ${t}`,
    `C ${left - c * 0.2} ${t} ${left + c * 0.1} ${t + depth} ${left + c} ${t + depth}`,
    `L ${Math.max(left + c, right - c)} ${t + depth}`,
    `C ${right - c * 0.1} ${t + depth} ${right + c * 0.2} ${t} ${right + c} ${t}`,
    `L ${width - r} ${t}`,
    `Q ${width} ${t} ${width} ${t + r}`,
    `L ${width} ${bottom - r}`,
    `Q ${width} ${bottom} ${width - r} ${bottom}`,
    `L ${r} ${bottom}`,
    `Q 0 ${bottom} 0 ${bottom - r}`,
    `L 0 ${t + r}`,
    `Q 0 ${t} ${r} ${t}`,
    'Z',
  ].join(' ')
}

export function useNotchBar(railRef, active) {
  const state = useRef({ x: null, w: 0, vx: 0, vw: 0, raf: 0 })

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return undefined
    const svg = rail.querySelector('[data-notch-bar]')
    const path = svg?.querySelector('path')
    const pill = rail.querySelector('[data-notch-pill]')
    const item = rail.querySelector(`[data-index="${active}"]`)
    if (!svg || !path || !pill || !item) return undefined
    const s = state.current

    const draw = () => {
      const width = rail.scrollWidth
      const height = rail.clientHeight
      const speed = Math.abs(s.vx)
      svg.setAttribute('width', width)
      svg.setAttribute('height', height)
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
      path.setAttribute('d', barPath(width, height, s.x, s.w, Math.min(speed * 0.05, 44), 1 - Math.min(speed / 2600, 0.32)))
      // The pill rides with the dip, stretched a little along its way.
      pill.style.width = `${s.w}px`
      pill.style.transform = `translateX(${s.x - s.w / 2}px) scaleX(${1 + Math.min(speed / 9000, 0.12)})`
    }

    const target = () => ({ x: item.offsetLeft + item.offsetWidth / 2, w: item.offsetWidth })

    cancelAnimationFrame(s.raf)
    const goal = target()
    if (s.x === null || reducedMotion()) {
      s.x = goal.x
      s.w = goal.w
      s.vx = 0
      s.vw = 0
      draw()
    } else {
      // A spring with a little overshoot, stepped per frame so the stretch can follow the speed.
      let last = performance.now()
      const step = (now) => {
        const dt = Math.min(0.032, (now - last) / 1000)
        last = now
        const g = target()
        s.vx += (280 * (g.x - s.x) - 22 * s.vx) * dt
        s.vw += (280 * (g.w - s.w) - 22 * s.vw) * dt
        s.x += s.vx * dt
        s.w += s.vw * dt
        draw()
        const settled = Math.abs(g.x - s.x) < 0.3 && Math.abs(s.vx) < 4 && Math.abs(g.w - s.w) < 0.3
        if (settled) {
          s.x = g.x
          s.w = g.w
          s.vx = 0
          s.vw = 0
          draw()
          s.raf = 0
        } else s.raf = requestAnimationFrame(step)
      }
      s.raf = requestAnimationFrame(step)
    }

    // Widths change with the font load, the breakpoints and the catalogue: keep the dip under its item.
    const resize = new ResizeObserver(() => {
      if (s.raf) return
      const g = target()
      s.x = g.x
      s.w = g.w
      draw()
    })
    resize.observe(rail)
    return () => {
      resize.disconnect()
      cancelAnimationFrame(s.raf)
      s.raf = 0
    }
  }, [railRef, active])
}
