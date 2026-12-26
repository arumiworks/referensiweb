import { motion } from 'motion/react'
import type { PlayProps } from '../types.ts'
import { Player } from './figures.tsx'
import { Versus } from './versus.tsx'

const GOAL = 8
export default function Race(p: PlayProps) {
  return (
    <Versus {...p} goal={GOAL} step={(pos, t, ok) => pos.map((x, i) => (i === t && ok ? x + 1 : x))}
      winner={(pos) => { const i = pos.findIndex((x) => x >= GOAL); return i < 0 ? null : i }}
      summary={() => `${GOAL} lompatan sampai garis akhir.`}
      scene={(pos, last) => (
        <div className="ground absolute inset-0 grid" style={{ gridTemplateRows: `repeat(${pos.length}, 1fr)` }}>
          <div className="absolute inset-y-0 right-[7%] w-[1.2em]" style={{ background: 'repeating-conic-gradient(#161616 0 25%, #fff 0 50%) 0 0 / 1.2em 1.2em' }} />
          {pos.map((x, t) => (
            <div key={t} className="relative min-h-0 border-b border-dashed border-line-strong last:border-0">
              {Array.from({ length: GOAL }, (_, i) => <span key={i} className="absolute bottom-0 h-[15%] w-px bg-line-strong" style={{ left: `${8 + i * 10}%` }} />)}
              <motion.div className="absolute bottom-[4%] h-[88%]" animate={{ left: `${3 + x * 10.4}%` }} transition={{ duration: 0.55, ease: 'easeOut' }}>
                <motion.div key={last?.team === t ? last.id : 0} className="h-full" animate={last?.team === t ? (last.right ? { y: ['0%', '-22%', '0%'] } : { rotate: [0, -8, 8, 0] }) : {}} transition={{ duration: 0.55 }}><Player team={t} sack className="h-full" /></motion.div>
              </motion.div>
            </div>
          ))}
        </div>
      )} />
  )
}
