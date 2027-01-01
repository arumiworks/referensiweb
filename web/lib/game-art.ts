import type { GameArt } from '../../shared/media.ts'
import type { GameKey } from '../../shared/modes.ts'

declare const __GAME_ART__: Partial<Record<GameKey, GameArt>> | undefined
/** Pictures of games that are delivered in visuals/out. Tests run without them, so always handle a missing one. */
export const GAME_ART: Partial<Record<GameKey, GameArt>> = typeof __GAME_ART__ === 'undefined' ? {} : __GAME_ART__
