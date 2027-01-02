import { motion } from 'motion/react'
import type { PlayProps } from '../types.ts'
import { Player } from './figures.tsx'
import { Versus } from './versus.tsx'

const GOAL = 7
export default function Climb(p: PlayProps) {
  return (
    <Versus
      {...p}
      goal={GOAL}
      step={(pos, t, ok) => pos.map((x, i) => (i === t ? Math.max(0, x + (ok ? 1 : -1)) : x))}
      winner={(pos) => {
        const i = pos.findIndex((x) => x >= GOAL)
        return i < 0 ? null : i
      }}
      summary={() => 'Sampai di puncak lebih dulu.'}
      scene={(pos) => (
        <div className="absolute inset-0 flex justify-around px-[4%]">
          <div className="absolute inset-x-0 bottom-0 h-[8%] ground bg-muted" />
          {pos.map((x, t) => (
            <div key={t} className="relative h-full w-[8em]">
              <div className="absolute top-[14%] bottom-[4%] left-1/2 w-[1.1em] -translate-x-1/2 rounded-full bg-[#c4a574] shadow-[0.15em_0.15em_0_#8a6a3f]" />
              <svg viewBox="0 0 120 40" className="absolute top-[3%] left-1/2 w-[8em] -translate-x-1/2" aria-hidden="true">
                <ellipse cx="60" cy="14" rx="54" ry="9" fill="none" stroke="#8a6a3f" strokeWidth="5" />
                {[14, 44, 76, 106].map((cx, i) => (
                  <g key={cx}>
                    <path d={`M${cx} 18v6`} stroke="#8a6a3f" strokeWidth="1.5" />
                    <rect
                      x={cx - 7}
                      y="24"
                      width="14"
                      height="13"
                      rx="3"
                      fill={['#e7a07a', '#f0d48a', '#9ec4ef', '#e7a0c0'][i]}
                      stroke="#fff7ea"
                      strokeWidth="2"
                    />
                  </g>
                ))}
              </svg>
              <motion.div
                className="absolute left-1/2 h-[34%] -translate-x-1/2"
                initial={false}
                animate={{ bottom: `${3 + (x / GOAL) * 54}%` }}
                transition={{ type: 'spring', stiffness: 90, damping: 13 }}
              >
                <Player team={t} arms="climb" className="h-full" />
              </motion.div>
            </div>
          ))}
        </div>
      )}
    />
  )
}
