import type { ComponentType } from 'react'
import type { TOOLS } from '../../../shared/modes.ts'
import type { PlayProps } from '../types.ts'
import Balance from './balance.tsx'
import Chain from './chain.tsx'
import Clock from './clock.tsx'
import Congklak from './congklak.tsx'
import Doodle from './doodle.tsx'
import Music from './music.tsx'
import OddOne from './odd-one.tsx'
import OneStroke from './one-stroke.tsx'
import Peta from './peta.tsx'
import Pipes from './pipes.tsx'
import Robot from './robot.tsx'
import Ships from './ships.tsx'
import Shop from './shop.tsx'
import Slide from './slide.tsx'
import Tangram from './tangram.tsx'
import Trace from './trace.tsx'
import Wheel from './wheel.tsx'

const MAP: Record<(typeof TOOLS)[number], ComponentType<PlayProps>> = {
  clock: Clock,
  balance: Balance,
  robot: Robot,
  shop: Shop,
  slide: Slide,
  'one-stroke': OneStroke,
  pipes: Pipes,
  congklak: Congklak,
  ships: Ships,
  trace: Trace,
  music: Music,
  wheel: Wheel,
  'odd-one': OddOne,
  doodle: Doodle,
  chain: Chain,
  tangram: Tangram,
  peta: Peta,
}
export default function Tool(p: PlayProps) {
  const T = MAP[p.ifp.tool!]
  return <T {...p} />
}
