import type { ModelName } from './models.ts'
import { MODELS } from './models.ts'

/** A picture, clip or 3D model that another agent delivered in visuals/out. Built by scripts/visuals.ts, never written by hand. */
export interface Media {
  id: string
  /** cover: catalogue card and start screen. term: the picture of one word. clip: a short video. model: a 3D object to turn. */
  slot: 'cover' | 'term' | 'clip' | 'model'
  url: string
  alt: string
  /** The same picture, 640 pixels wide, for `cover`. The catalogue shows 24 of them at once. */
  thumb?: string
  /** The word this picture shows, for `term`. */
  term?: string
  /** First frame of a clip, or a still of a model. Shown while the file loads and where it cannot run. */
  poster?: string
  /** What the class talks about after a clip. */
  ask?: string
  parts?: Part[]
  /** Credit that a CC BY model must keep on the screen. */
  credit?: string
}
/** The picture that stands for an IFP: a delivered cover, a still of its first 3D scene, or the still of a delivered model. */
export const coverOf = (i: { media?: Media[]; models?: readonly ModelName[] | undefined }): { url: string; alt: string; thumb?: string } | undefined => {
  const m = i.media?.find((x) => x.slot === 'cover'),
    name = i.models?.[0],
    still = i.media?.find((x) => x.slot === 'model' && x.poster)
  return m ?? (name ? { url: stillOf(name), alt: MODELS[name].alt } : still ? { url: still.poster!, alt: still.alt } : undefined)
}
export const stillOf = (name: ModelName) => `/stills/${name}.webp`
export interface Part {
  id: string
  name: string
  note: string
  at?: [number, number, number]
}
/** The picture of one game, see GAME_KEYS in modes.ts. Vite puts the delivered ones into the app, see vite.config.ts. */
export interface GameArt {
  url: string
  thumb: string
  alt: string
}
