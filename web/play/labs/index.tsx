import type { ComponentType } from 'react'
import { lazy } from 'react'
import type { LABS } from '../../../shared/modes.ts'
import type { PlayProps } from '../types.ts'

type Id = (typeof LABS)[number]
const from = (f: () => Promise<Record<string, unknown>>, name: string) => lazy(async () => ({ default: (await f())[name] as ComponentType<PlayProps> }))
const motion = () => import('./motion.tsx'),
  space = () => import('./space.tsx'),
  matter = () => import('./matter.tsx'),
  maths = () => import('./maths.tsx'),
  numbers = () => import('./numbers.tsx'),
  code = () => import('./code.tsx')
export const LAB_MAP: Record<Id, ComponentType<PlayProps>> = {
  projectile: from(motion, 'Projectile'),
  pendulum: from(motion, 'Pendulum'),
  lever: from(motion, 'Lever'),
  spring: from(motion, 'Spring'),
  force: from(motion, 'Force'),
  pressure: from(motion, 'Pressure'),
  sound: from(motion, 'Sound'),
  mirror: from(motion, 'Mirror'),
  moon: from(space, 'Moon'),
  planets: from(space, 'Planets'),
  eclipse: from(space, 'Eclipse'),
  weight: from(space, 'Weight'),
  circuit: from(matter, 'Circuit'),
  ph: from(matter, 'Ph'),
  density: from(matter, 'Density'),
  thermometer: from(matter, 'Thermometer'),
  'color-mix': from(matter, 'ColorMix'),
  matter: from(matter, 'Matter'),
  'food-web': from(matter, 'FoodWeb'),
  pythagoras: from(maths, 'Pythagoras'),
  'line-graph': from(maths, 'LineGraph'),
  transform: from(maths, 'Transform'),
  area: from(maths, 'Area'),
  cuboid: from(maths, 'Cuboid'),
  angle: from(maths, 'Angle'),
  riemann: from(maths, 'Riemann'),
  trig: from(maths, 'Trig'),
  fractal: from(maths, 'Fractal'),
  'map-scale': from(maths, 'MapScale'),
  'number-line': from(numbers, 'NumberLine'),
  fraction: from(numbers, 'Fraction'),
  percent: from(numbers, 'Percent'),
  dice: from(numbers, 'Dice'),
  stats: from(numbers, 'Stats'),
  recipe: from(numbers, 'Recipe'),
  zakat: from(numbers, 'Zakat'),
  binary: from(code, 'Binary'),
  logic: from(code, 'Logic'),
  sorting: from(code, 'Sorting'),
  cipher: from(code, 'Cipher'),
}
export default function LabHost(p: PlayProps) {
  const L = LAB_MAP[p.ifp.lab!]
  return <L {...p} />
}
