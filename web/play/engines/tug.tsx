import { motion } from 'motion/react'
import type { PlayProps } from '../types.ts'
import { Player } from './figures.tsx'
import { Versus } from './versus.tsx'

const GOAL = 5
/** pos[0] - pos[1] is how far the rope has moved toward the left team. */
export default function Tug(p: PlayProps) {
  return (
    <Versus
      {...p}
      goal={GOAL}
      step={(pos, t, ok) => pos.map((x, i) => (i === t && ok ? x + 1 : x))}
      winner={(pos) => {
        const d = pos[0]! - pos[1]!
        return d >= GOAL ? 0 : d <= -GOAL ? 1 : null
      }}
      summary={(pos, w) => `Unggul ${Math.abs(pos[0]! - pos[1]!)} tarikan dengan ${pos[w]} jawaban tepat.`}
      scene={(pos, last) => {
        const d = pos[0]! - pos[1]!
        return (
          <div className="absolute inset-0">
            <div className="absolute inset-x-0 bottom-0 h-[22%] ground bg-muted" />
            {Array.from({ length: 11 }, (_, i) => i - 5).map((i) => (
              <span
                key={i}
                className={`absolute bottom-[22%] w-px ${i === 0 ? 'h-[55%] bg-ink' : Math.abs(i) === 5 ? 'h-[40%] bg-ink' : 'h-[6%] bg-line-strong'}`}
                style={{ left: `${50 + i * 5}%` }}
              />
            ))}
            <motion.div
              className="absolute inset-x-0 bottom-[14%] h-[62%]"
              animate={{ x: `${-d * 5}%` }}
              transition={{ type: 'spring', stiffness: 90, damping: 14 }}
            >
              <div className="absolute top-[45%] left-[8%] h-[0.5em] w-[84%] -translate-y-1/2 rounded-full bg-[#b08850]" />
              <div
                className="absolute top-[45%] left-1/2 h-[2.6em] w-[1.4em] -translate-x-1/2 bg-error"
                style={{ clipPath: 'polygon(0 0,100% 0,100% 100%,50% 75%,0 100%)' }}
              />
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute h-full"
                  style={{ left: `${9 + i * 8}%` }}
                  animate={{ rotate: last?.team === 0 && last.right ? [-6, -20, -6] : -6 }}
                >
                  <Player team={0} arms="pull" className="h-full" />
                </motion.div>
              ))}
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute h-full"
                  style={{ right: `${9 + i * 8}%` }}
                  animate={{ rotate: last?.team === 1 && last.right ? [6, 20, 6] : 6 }}
                >
                  <Player team={1} arms="pull" className="h-full -scale-x-100" />
                </motion.div>
              ))}
            </motion.div>
          </div>
        )
      }}
    />
  )
}
