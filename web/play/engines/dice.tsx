import { motion } from 'motion/react'

const DOTS: Record<number, [number, number][]> = {
  1: [[2, 2]],
  2: [
    [1, 1],
    [3, 3],
  ],
  3: [
    [1, 1],
    [2, 2],
    [3, 3],
  ],
  4: [
    [1, 1],
    [1, 3],
    [3, 1],
    [3, 3],
  ],
  5: [
    [1, 1],
    [1, 3],
    [2, 2],
    [3, 1],
    [3, 3],
  ],
  6: [
    [1, 1],
    [1, 2],
    [1, 3],
    [3, 1],
    [3, 2],
    [3, 3],
  ],
}
export const Die = ({ value, spin, className }: { value: number; spin?: number; className?: string }) => (
  <motion.svg
    key={spin}
    viewBox="0 0 40 40"
    className={className}
    role="img"
    aria-label={`Dadu ${value}`}
    initial={spin ? { rotate: -200, scale: 0.6 } : false}
    animate={{ rotate: 0, scale: 1 }}
    transition={{ duration: 0.5 }}
  >
    <rect x="2" y="4" width="36" height="34" rx="7" fill="#e6d8c3" />
    <rect x="1.5" y="1.5" width="37" height="35" rx="7" fill="#fff7ea" />
    {DOTS[value]!.map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x * 10} cy={y * 10} r="3.4" fill="#2b1d1a" />
    ))}
  </motion.svg>
)
