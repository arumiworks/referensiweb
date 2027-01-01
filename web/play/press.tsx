import { useRef } from 'react'
import type { ButtonHTMLAttributes, MouseEvent, PointerEvent } from 'react'

/** A browser sends its own click right after a tap. It may not count twice. */
const ECHO = 700
/**
 * Presses that count for every finger on its own. A browser makes a `click` only from a tap with one finger,
 * so two teams that touch the board at the same moment would lose an answer with `onClick`.
 * `click` stays for keyboards and screen readers. Needs `touch-action: none` on `.play`, or the browser takes two fingers for a pinch.
 */
export function usePress(fire: () => void, disabled = false) {
  const down = useRef(new Set<number>()), last = useRef(0)
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => { if (!disabled && e.button <= 0) down.current.add(e.pointerId) },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      if (!down.current.delete(e.pointerId) || disabled) return
      const r = e.currentTarget.getBoundingClientRect()
      // A finger keeps its target when it slides away, so check where it was lifted.
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return
      last.current = Date.now(); fire()
    },
    onPointerCancel: (e: PointerEvent<HTMLElement>) => { down.current.delete(e.pointerId) },
    onClick: (_: MouseEvent<HTMLElement>) => { if (!disabled && Date.now() - last.current > ECHO) fire() },
  }
}

/** A plain button of the board. Use it in place of `<button onClick>`. */
export const Press = ({ onPress, disabled = false, ...p }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & { onPress: () => void }) =>
  <button type="button" {...p} disabled={disabled} {...usePress(onPress, disabled)} />
