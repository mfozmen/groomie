// Zoom + pan for the rendered graph. The canvas stays a native scroll container; zooming resizes
// the SVG (crisp at any scale, scrollbars stay truthful) and corrects the scroll offset so the point
// under the cursor stays put.

export const MIN_SCALE = 0.1
export const MAX_SCALE = 4
const STEP = 1.25
const MARGIN = 32 // the canvas padding: fit leaves this much air around the graph
const DRAG_THRESHOLD = 4 // px of movement before a press becomes a pan instead of a click

type Size = { w: number; h: number }

export const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s))

// Graphviz sizes its SVG in points; the browser renders 1pt = 4/3px.
const toPx = (v: string | null): number => {
  const m = /^([\d.]+)\s*(pt|px)?$/.exec(v?.trim() ?? '')
  if (!m) return 0
  return m[2] === 'pt' ? (Number(m[1]) * 4) / 3 : Number(m[1])
}

export function svgSize(svg: SVGSVGElement): Size {
  const w = toPx(svg.getAttribute('width'))
  const h = toPx(svg.getAttribute('height'))
  if (w && h) return { w, h }
  const vb = (svg.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number)
  if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) return { w: (vb[2] * 4) / 3, h: (vb[3] * 4) / 3 }
  return { w: 0, h: 0 }
}

// Largest scale that shows the whole graph, never above 100%; 1 when there is nothing to measure.
export function fitScale(view: Size, content: Size, margin: number): number {
  if (view.w <= 0 || view.h <= 0 || content.w <= 0 || content.h <= 0) return 1
  return clampScale(Math.min(1, (view.w - 2 * margin) / content.w, (view.h - 2 * margin) / content.h))
}

// ctrl+wheel deltas range from ~1 (trackpad pinch) to ~100 (a mouse notch); cap so a notch is a
// comfortable step rather than a jump.
export const wheelFactor = (deltaY: number) => Math.exp(-Math.max(-50, Math.min(50, deltaY)) * 0.01)

export interface Zoom {
  scale(): number
  setScale(next: number, at?: { x: number; y: number }): void
  fit(): void
}

// One graph is shown at a time; attaching the next one detaches the previous window listeners.
let detachPrevious: AbortController | null = null

export function attachZoom(canvas: HTMLElement, svg: SVGSVGElement, bar: HTMLElement): Zoom {
  detachPrevious?.abort()
  const life = new AbortController()
  detachPrevious = life
  const base = svgSize(svg)
  let scale = 1

  bar.innerHTML = `<button type="button" class="zoom-out" title="Zoom out" aria-label="Zoom out">−</button>
    <button type="button" class="zoom-label" title="Reset to 100%" aria-label="Reset zoom to 100%">100%</button>
    <button type="button" class="zoom-in" title="Zoom in" aria-label="Zoom in">+</button>
    <button type="button" class="zoom-fit" title="Fit to screen">Fit</button>`
  const label = bar.querySelector<HTMLElement>('.zoom-label')!

  const setScale = (next: number, at?: { x: number; y: number }) => {
    next = clampScale(next)
    // Default anchor: the middle of the visible area.
    const box = canvas.getBoundingClientRect()
    const x = at?.x ?? box.left + canvas.clientWidth / 2
    const y = at?.y ?? box.top + canvas.clientHeight / 2
    const before = svg.getBoundingClientRect()
    const u = (x - before.left) / scale
    const v = (y - before.top) / scale
    scale = next
    if (base.w && base.h) {
      svg.style.width = `${base.w * scale}px`
      svg.style.height = `${base.h * scale}px`
    }
    const after = svg.getBoundingClientRect()
    canvas.scrollLeft += after.left + u * scale - x
    canvas.scrollTop += after.top + v * scale - y
    label.textContent = `${Math.round(scale * 100)}%`
  }
  const fit = () => setScale(fitScale({ w: canvas.clientWidth, h: canvas.clientHeight }, base, MARGIN))

  bar.querySelector('.zoom-in')!.addEventListener('click', () => setScale(scale * STEP))
  bar.querySelector('.zoom-out')!.addEventListener('click', () => setScale(scale / STEP))
  label.addEventListener('click', () => setScale(1))
  bar.querySelector('.zoom-fit')!.addEventListener('click', fit)

  // Chrome / Firefox / Edge report a trackpad pinch as ctrl+wheel; a plain wheel keeps scrolling.
  canvas.addEventListener(
    'wheel',
    (ev) => {
      if (!ev.ctrlKey && !ev.metaKey) return
      ev.preventDefault()
      if (pinching) return // Safari may report the same pinch as gesture events too
      setScale(scale * wheelFactor(ev.deltaY), { x: ev.clientX, y: ev.clientY })
    },
    { passive: false },
  )

  // Safari reports a trackpad pinch as non-standard gesture events carrying a cumulative scale.
  type Gesture = Event & { scale: number; clientX: number; clientY: number }
  let gestureStart = 1
  let pinching = false
  canvas.addEventListener('gesturestart', (ev) => {
    ev.preventDefault()
    gestureStart = scale
    pinching = true
  })
  canvas.addEventListener('gestureend', () => {
    pinching = false
  })
  canvas.addEventListener('gesturechange', (ev) => {
    const g = ev as Gesture
    ev.preventDefault()
    setScale(gestureStart * g.scale, { x: g.clientX, y: g.clientY })
  })

  // Drag to pan. A press that moves past the threshold is a pan, and the click it ends with is
  // swallowed so it doesn't also open a node's details.
  // A press on the canvas's own scrollbar belongs to the browser. Measured against the canvas box,
  // not offsetX, which is relative to whatever node the press landed on.
  const onScrollbar = (ev: MouseEvent) => {
    const r = canvas.getBoundingClientRect()
    return (
      (canvas.clientWidth > 0 && ev.clientX - r.left - canvas.clientLeft >= canvas.clientWidth) ||
      (canvas.clientHeight > 0 && ev.clientY - r.top - canvas.clientTop >= canvas.clientHeight)
    )
  }
  let drag: { x: number; y: number; moved: boolean } | null = null
  let swallowClick = false
  canvas.addEventListener('mousedown', (ev) => {
    swallowClick = false // a drag released outside the canvas never delivered its click here
    if (ev.button !== 0 || onScrollbar(ev)) return
    ev.preventDefault() // no text selection while dragging
    drag = { x: ev.clientX, y: ev.clientY, moved: false }
  })
  const opts = { signal: life.signal }
  window.addEventListener('mousemove', (ev) => {
    if (!drag) return
    const dx = ev.clientX - drag.x
    const dy = ev.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    drag.moved = true
    canvas.classList.add('panning')
    canvas.scrollLeft -= dx
    canvas.scrollTop -= dy
    drag.x = ev.clientX
    drag.y = ev.clientY
  }, opts)
  window.addEventListener('mouseup', () => {
    if (drag?.moved) swallowClick = true
    drag = null
    canvas.classList.remove('panning')
  }, opts)
  canvas.addEventListener(
    'click',
    (ev) => {
      if (!swallowClick) return
      swallowClick = false
      ev.stopImmediatePropagation()
    },
    true,
  )

  fit()
  return { scale: () => scale, setScale, fit }
}
