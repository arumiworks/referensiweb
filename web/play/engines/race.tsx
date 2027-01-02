import { motion } from 'motion/react'
import type { PlayProps } from '../types.ts'
import { Player } from './figures.tsx'
import { Versus } from './versus.tsx'

const GOAL = 8
export default function Race(p: PlayProps) {
  return (
    <Versus
      {...p}
      goal={GOAL}
      step={(pos, t, ok) => pos.map((x, i) => (i === t && ok ? x + 1 : x))}
      winner={(pos) => {
        const i = pos.findIndex((x) => x >= GOAL)
        return i < 0 ? null : i
      }}
      summary={() => `${GOAL} lompatan sampai garis akhir.`}
      scene={(pos, last) => (
        <div className="ground absolute inset-0 grid" style={{ gridTemplateRows: `repeat(${pos.length}, 1fr)` }}>
          <div className="absolute inset-y-[8%] right-[3%] flex w-[2.4em] flex-col justify-between" aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => (
              <span
                key={i}
                className="h-[1.5em] w-full"
                style={{ background: ['#c62f3b', '#1f63d6', '#e0a100', '#1b7f3b'][i % 4], clipPath: 'polygon(0 0,100% 50%,0 100%)' }}
              />
            ))}
          </div>
          {pos.map((x, t) => (
            <div key={t} className="relative min-h-0 border-b border-dashed border-line-strong last:border-0">
              {Array.from({ length: GOAL }, (_, i) => (
                <span key={i} className="absolute bottom-0 h-[15%] w-px bg-line-strong" style={{ left: `${8 + i * 10}%` }} />
              ))}
              <motion.div
                className="absolute bottom-[2%] h-[96%] w-[5.2em]"
                animate={{ left: `${3 + x * 10.4}%` }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
              >
                <motion.div
                  key={last?.team === t ? last.id : 0}
                  className="h-full"
                  animate={last?.team === t ? (last.right ? { y: ['0%', '-22%', '0%'] } : { rotate: [0, -8, 8, 0] }) : {}}
                  transition={{ duration: 0.55 }}
                >
                  <Player team={t} sack className="h-full w-full" />
                </motion.div>
              </motion.div>
            </div>
          ))}
        </div>
      )}
    />
  )
}
