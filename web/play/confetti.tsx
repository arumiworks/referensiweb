import { motion } from 'motion/react'
import { createContext, useContext } from 'react'
import { TeamShape } from './teams.tsx'

/** True when the board may show confetti: not for teenagers, and not while motion is paused. */
export const Cheer = createContext(false)
export const useCheer = () => useContext(Cheer)

const PIECES = [
  { x: 18, y: 28, t: 0, d: 0 },
  { x: 72, y: 22, t: 1, d: 0.05 },
  { x: 40, y: 16, t: 2, d: 0.1 },
  { x: 58, y: 34, t: 3, d: 0.08 },
  { x: 30, y: 40, t: 1, d: 0.12 },
]

/** Three to six team shapes, out and down within 0.7 seconds. */
export function Confetti({ show }: { show: boolean }) {
  const cheer = useCheer()
  if (!show || !cheer) return null
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {PIECES.map((p, i) => (
        <motion.span
          key={i}
          className="absolute"
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
          initial={{ scale: 0.4, y: 0, opacity: 1 }}
          animate={{ scale: 1, y: '2.4em', opacity: 0 }}
          transition={{ duration: 0.7, delay: p.d, ease: 'easeOut' }}
        >
          <TeamShape team={p.t} className="size-[1.3em]" />
        </motion.span>
      ))}
    </div>
  )
}
