import type { PointerEvent } from 'react'
/** Pointer position in the coordinates of the SVG's viewBox. */
export function svgPoint(e: PointerEvent<Element>, svg: SVGSVGElement | null) {
  const m = svg?.getScreenCTM()
  if (!m) return { x: 0, y: 0 }
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
  return { x: p.x, y: p.y }
}
