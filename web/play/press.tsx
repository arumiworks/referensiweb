import { motion } from 'motion/react'
import type { ButtonHTMLAttributes, MouseEvent, PointerEvent } from 'react'
import { forwardRef, useRef } from 'react'

/** A browser sends its own click right after a tap. It may not count twice. */
const ECHO = 700
/**
 * Presses that count for every finger on its own. A browser makes a `click` only from a tap with one finger,
 * so two teams that touch the board at the same moment would lose an answer with `onClick`.
 * `click` stays for keyboards and screen readers. Needs `touch-action: none` on `.play`, or the browser takes two fingers for a pinch.
 */
export function usePress(fire: () => void, disabled = false) {
  const down = useRef(new Set<number>()),
    last = useRef(0)
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (!disabled && e.button <= 0) down.current.add(e.pointerId)
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      if (!down.current.delete(e.pointerId) || disabled) return
      const r = e.currentTarget.getBoundingClientRect()
      // A finger keeps its target when it slides away, so check where it was lifted.
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return
      last.current = Date.now()
      fire()
    },
    onPointerCancel: (e: PointerEvent<HTMLElement>) => {
      down.current.delete(e.pointerId)
    },
    onClick: (_: MouseEvent<HTMLElement>) => {
      if (!disabled && Date.now() - last.current > ECHO) fire()
    },
  }
}

/** A plain button of the board. Use it in place of `<button onClick>`. */
export const Press = forwardRef<HTMLButtonElement, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & { onPress: () => void }>(
  ({ onPress, disabled = false, ...p }, ref) => <button ref={ref} type="button" {...p} disabled={disabled} {...usePress(onPress, disabled)} />,
)
Press.displayName = 'Press'

/** A board button that still uses motion. Use it in place of `<motion.button onClick>`. */
export const MotionPress = forwardRef<
  HTMLButtonElement,
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & { onPress: () => void } & Record<string, unknown>
>(({ onPress, disabled = false, ...p }, ref) => (
  <motion.button ref={ref} type="button" {...(p as object)} disabled={Boolean(disabled)} {...usePress(onPress as () => void, Boolean(disabled))} />
))
MotionPress.displayName = 'MotionPress'

/** Press for a drawing or a drop area that is not a button. */
export function Tap({
  onPress,
  disabled = false,
  as = 'div',
  ...p
}: { onPress: () => void; disabled?: boolean; as?: 'div' | 'g' | 'circle' } & Record<string, unknown>) {
  const press = usePress(onPress, disabled) as object
  if (as === 'g') return <g {...(p as object)} {...press} />
  if (as === 'circle') return <circle {...(p as object)} {...press} />
  return <div {...(p as object)} {...press} />
}
