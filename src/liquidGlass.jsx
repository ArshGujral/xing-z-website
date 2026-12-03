import { useEffect, useRef } from 'react'

// Liquid Glass, after iOS: a clear slab whose rounded rim bends what lies behind it, with the colours splitting a
// little at the very edge. Chromium can run an SVG filter as a backdrop-filter, so there the glass refracts for real;
// Safari and Firefox can't, and keep the frosted fallback in .lg (index.css).
export const canRefract =
  typeof navigator !== 'undefined' &&
  Boolean(navigator.userAgentData?.brands?.some((b) => /Chromium|Google Chrome|Microsoft Edge/.test(b.brand)))

const SVG_NS = 'http://www.w3.org/2000/svg'
let defs = null
let count = 0

function filterHost() {
  if (defs) return defs
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
  defs = document.createElementNS(SVG_NS, 'defs')
  svg.append(defs)
  document.body.append(svg)
  return defs
}

// The rim's displacement map: red and green hold how far, and which way, each pixel looks for what to show. Flat in
// the middle; across the rim (the bezel) it looks further and further inward, as a rounded glass edge would, so the
// page behind is magnified and bent there. Drawn once per size of the glass.
function displacementMap(w, h, radius, bezel) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(w, h)
  const px = img.data
  const r = Math.min(radius, w / 2, h / 2)
  const hx = w / 2
  const hy = h / 2
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - hx
      const dy = y + 0.5 - hy
      const qx = Math.abs(dx) - (hx - r)
      const qy = Math.abs(dy) - (hy - r)
      let inside
      let nx = 0
      let ny = 0
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1
        inside = r - l
        nx = (qx / l) * Math.sign(dx)
        ny = (qy / l) * Math.sign(dy)
      } else if (qx > qy) {
        inside = r - qx
        nx = Math.sign(dx)
      } else {
        inside = r - qy
        ny = Math.sign(dy)
      }
      const t = Math.min(1, Math.max(0, inside / bezel))
      const f = 1 - Math.sqrt(1 - (1 - t) * (1 - t)) // 1 at the edge, falling fast to 0 inside the bezel
      const i = (y * w + x) * 4
      px[i] = 128 - nx * f * 127
      px[i + 1] = 128 - ny * f * 127
      px[i + 2] = 128
      px[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return canvas.toDataURL()
}

function el(name, attrs) {
  const node = document.createElementNS(SVG_NS, name)
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v))
  return node
}

const ONLY = {
  r: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
  g: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
  b: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
}

// The filter: a touch of blur, the rim's bend drawn three times with slightly different strengths for red, green and
// blue (the colour split at the edge), recombined and made a little more vivid, as iOS glass is.
function buildFilter(id) {
  const f = el('filter', { id, x: '0', y: '0', filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })
  const map = el('feImage', { x: '0', y: '0', preserveAspectRatio: 'none', result: 'map' })
  f.append(el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: '1.2', result: 'soft' }), map)
  const parts = ['r', 'g', 'b'].map((c, i) => {
    f.append(el('feDisplacementMap', { in: 'soft', in2: 'map', xChannelSelector: 'R', yChannelSelector: 'G', result: `d${c}`, 'data-k': String(1 + i * 0.07) }))
    f.append(el('feColorMatrix', { in: `d${c}`, type: 'matrix', values: ONLY[c], result: c }))
    return c
  })
  f.append(el('feBlend', { in: parts[0], in2: parts[1], mode: 'screen', result: 'rg' }))
  f.append(el('feBlend', { in: 'rg', in2: parts[2], mode: 'screen', result: 'rgb' }))
  f.append(el('feColorMatrix', { in: 'rgb', type: 'saturate', values: '1.5' }))
  return { f, map }
}

// Makes the element behind ref a refracting glass slab in Chromium. bezel: how wide the bending rim is, in px;
// bend: how far the rim reaches in for what it shows, in px.
export function useLiquidGlass(ref, { bezel = 16, bend = 18 } = {}) {
  const size = useRef('')
  useEffect(() => {
    const node = ref.current
    if (!node || !canRefract) return undefined
    const id = `lg-${++count}`
    const { f, map } = buildFilter(id)
    filterHost().append(f)
    const draw = () => {
      const w = Math.round(node.offsetWidth)
      const h = Math.round(node.offsetHeight)
      if (!w || !h) return
      const key = `${w}x${h}`
      if (key === size.current) return
      size.current = key
      const radius = parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0
      const b = Math.min(bezel, h / 2, w / 2)
      f.setAttribute('width', w)
      f.setAttribute('height', h)
      map.setAttribute('width', w)
      map.setAttribute('height', h)
      map.setAttribute('href', displacementMap(w, h, radius, b))
      f.querySelectorAll('feDisplacementMap').forEach((d) => d.setAttribute('scale', String(2 * bend * Number(d.dataset.k))))
      node.style.backdropFilter = `url(#${id})`
    }
    draw()
    const watch = new ResizeObserver(draw)
    watch.observe(node)
    return () => {
      watch.disconnect()
      f.remove()
      node.style.backdropFilter = ''
      size.current = ''
    }
  }, [ref, bezel, bend])
}

// The same, for an element that is itself the glass (a round button, a small capsule): returns the ref to put on it.
export function useGlass(opts = {}) {
  const ref = useRef(null)
  useLiquidGlass(ref, opts)
  return ref
}

// A glass slab to sit behind a bar's contents (absolute, filling its parent), so dropdowns and other glass inside the
// bar aren't cut off by it or blurred against it.
export function GlassLayer({ className = '', bezel, bend, ...rest }) {
  const ref = useRef(null)
  useLiquidGlass(ref, { bezel, bend })
  return <span ref={ref} aria-hidden="true" className={`lg absolute inset-0 pointer-events-none ${className}`} {...rest} />
}
