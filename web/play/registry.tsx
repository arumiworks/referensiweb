import { lazy } from 'react'
import type { ComponentType } from 'react'
import type { Mode } from '../../shared/modes.ts'
import type { PlayProps } from './types.ts'

const load = (f: () => Promise<{ default: ComponentType<PlayProps> }>) => lazy(f)
const race = load(() => import('./engines/race.tsx'))
/** Add a new way to play here, in MODES (shared/ifp.ts) and in HOW (how.ts). */
export const ENGINES: Record<Mode, ComponentType<PlayProps>> = {
  lab: load(() => import('./labs/index.tsx')),
  tool: load(() => import('./tools/index.tsx')),
  model: load(() => import('./engines/model.tsx')),
  clip: load(() => import('./engines/clip.tsx')),
  cards: load(() => import('./engines/cards.tsx')),
  quiz: load(() => import('./engines/quiz.tsx')),
  tug: load(() => import('./engines/tug.tsx')),
  race,
  climb: load(() => import('./engines/climb.tsx')),
  balloon: load(() => import('./engines/balloon.tsx')),
  lane: load(() => import('./engines/lane.tsx')),
  snakes: load(() => import('./engines/snakes.tsx')),
  boxes: load(() => import('./engines/boxes.tsx')),
  ladder: load(() => import('./engines/ladder.tsx')),
  grid: load(() => import('./engines/grid.tsx')),
  memory: load(() => import('./engines/memory.tsx')),
  match: load(() => import('./engines/match.tsx')),
  unscramble: load(() => import('./engines/unscramble.tsx')),
  wordsearch: load(() => import('./engines/wordsearch.tsx')),
  crossword: load(() => import('./engines/crossword.tsx')),
  secret: load(() => import('./engines/secret.tsx')),
  sort: load(() => import('./engines/sort.tsx')),
  order: load(() => import('./engines/order.tsx')),
  boss: load(() => import('./engines/boss.tsx')),
  reveal: load(() => import('./engines/reveal.tsx')),
  spot: load(() => import('./engines/spot.tsx')),
  escape: load(() => import('./engines/escape.tsx')),
}
