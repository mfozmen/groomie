import { beforeEach, describe, expect, it } from 'vitest'
import { attachZoom, clampScale, fitScale, svgSize, wheelFactor, MAX_SCALE, MIN_SCALE } from './zoom'

const svgOf = (attrs: string) => {
  document.body.innerHTML = `<div class="canvas"><svg ${attrs}><g id="T1"><text>T1</text></g></svg></div>`
  return document.querySelector('svg') as SVGSVGElement
}

describe('pure helpers', () => {
  it('clamps the scale to its bounds', () => {
    expect(clampScale(100)).toBe(MAX_SCALE)
    expect(clampScale(0)).toBe(MIN_SCALE)
    expect(clampScale(1.5)).toBe(1.5)
  })

  it('reads the natural size from Graphviz pt attributes (pt → px)', () => {
    expect(svgSize(svgOf('width="300pt" height="150pt"'))).toEqual({ w: 400, h: 200 })
  })

  it('reads unitless / px sizes as-is and falls back to the viewBox', () => {
    expect(svgSize(svgOf('width="200" height="100px"'))).toEqual({ w: 200, h: 100 })
    expect(svgSize(svgOf('viewBox="0.00 0.00 120.00 60.00"'))).toEqual({ w: 160, h: 80 })
    expect(svgSize(svgOf(''))).toEqual({ w: 0, h: 0 })
  })

  it('fits large content into the view, never upscales, and is 1 when nothing is measurable', () => {
    expect(fitScale({ w: 800, h: 600 }, { w: 400, h: 200 }, 32)).toBe(1)
    expect(fitScale({ w: 800, h: 600 }, { w: 1472, h: 400 }, 32)).toBeCloseTo(0.5)
    expect(fitScale({ w: 0, h: 0 }, { w: 400, h: 200 }, 32)).toBe(1)
    expect(fitScale({ w: 800, h: 600 }, { w: 0, h: 0 }, 32)).toBe(1)
  })

  it('turns a wheel delta into a bounded zoom factor', () => {
    expect(wheelFactor(-10)).toBeGreaterThan(1)
    expect(wheelFactor(10)).toBeLessThan(1)
    expect(wheelFactor(1000)).toBe(wheelFactor(50))
  })
})

describe('attachZoom', () => {
  let canvas: HTMLElement
  let svg: SVGSVGElement
  let bar: HTMLElement

  beforeEach(() => {
    document.body.innerHTML = `<div class="zoom-bar"></div><div class="canvas"><svg width="300pt" height="150pt"><g id="T1"><text>T1</text></g></svg></div>`
    canvas = document.querySelector('.canvas')!
    svg = document.querySelector('svg') as SVGSVGElement
    bar = document.querySelector('.zoom-bar')!
    // jsdom has no layout: give the scroller writable scroll offsets and the SVG a rect that
    // moves with them, like a real scroll container would.
    Object.defineProperty(canvas, 'scrollLeft', { value: 0, writable: true })
    Object.defineProperty(canvas, 'scrollTop', { value: 0, writable: true })
    svg.getBoundingClientRect = () =>
      ({ left: 50 - canvas.scrollLeft, top: 20 - canvas.scrollTop }) as DOMRect
  })

  it('starts at 100% when the view is not measurable and sizes the SVG to its natural size', () => {
    const z = attachZoom(canvas, svg, bar)
    expect(z.scale()).toBe(1)
    expect(svg.style.width).toBe('400px')
    expect(svg.style.height).toBe('200px')
    expect(bar.querySelector('.zoom-label')!.textContent).toBe('100%')
  })

  it('zooms on ctrl/cmd + wheel (and trackpad pinch) and keeps the point under the cursor fixed', () => {
    const z = attachZoom(canvas, svg, bar)
    const ev = new WheelEvent('wheel', { deltaY: -50, ctrlKey: true, clientX: 150, clientY: 70, cancelable: true })
    canvas.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(true)
    const s = z.scale()
    expect(s).toBeGreaterThan(1)
    // the SVG point at (100, 50) was under the cursor; it must still be there after zooming
    expect(50 - canvas.scrollLeft + 100 * s).toBeCloseTo(150)
    expect(20 - canvas.scrollTop + 50 * s).toBeCloseTo(70)
  })

  it('leaves a plain wheel to scroll the canvas', () => {
    const z = attachZoom(canvas, svg, bar)
    const ev = new WheelEvent('wheel', { deltaY: -50, cancelable: true })
    canvas.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(false)
    expect(z.scale()).toBe(1)
  })

  it('zooms with Safari pinch gestures', () => {
    const z = attachZoom(canvas, svg, bar)
    const gesture = (type: string, scale: number) => {
      const e = Object.assign(new Event(type, { cancelable: true }), { scale, clientX: 150, clientY: 70 })
      canvas.dispatchEvent(e)
      return e
    }
    gesture('gesturestart', 1)
    expect(gesture('gesturechange', 2).defaultPrevented).toBe(true)
    expect(z.scale()).toBeCloseTo(2)
  })

  it('has +, −, 100% and Fit controls', () => {
    const z = attachZoom(canvas, svg, bar)
    const click = (sel: string) => bar.querySelector<HTMLButtonElement>(sel)!.click()
    click('.zoom-in')
    expect(z.scale()).toBeCloseTo(1.25)
    click('.zoom-out')
    click('.zoom-out')
    expect(z.scale()).toBeCloseTo(0.8)
    click('.zoom-label')
    expect(z.scale()).toBe(1)
    expect(bar.querySelector('.zoom-label')!.textContent).toBe('100%')
    Object.defineProperty(canvas, 'clientWidth', { value: 264 })
    Object.defineProperty(canvas, 'clientHeight', { value: 600 })
    click('.zoom-fit')
    expect(z.scale()).toBeCloseTo(0.5)
  })

  it('pans by dragging and swallows the click that ends a drag', () => {
    attachZoom(canvas, svg, bar)
    let clicks = 0
    canvas.addEventListener('click', () => clicks++)
    const text = svg.querySelector('text')!
    text.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0, clientX: 100, clientY: 100 }))
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 60, clientY: 70 }))
    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 60, clientY: 70 }))
    expect(canvas.scrollLeft).toBe(40)
    expect(canvas.scrollTop).toBe(30)
    text.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(clicks).toBe(0)
    // a plain click (no drag) still goes through
    text.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0, clientX: 10, clientY: 10 }))
    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 11, clientY: 10 }))
    text.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(clicks).toBe(1)
  })

  it('ignores non-primary buttons for panning', () => {
    attachZoom(canvas, svg, bar)
    canvas.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 2, clientX: 100, clientY: 100 }))
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 0, clientY: 0 }))
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(canvas.scrollLeft).toBe(0)
    expect(canvas.classList.contains('panning')).toBe(false)
  })
})
