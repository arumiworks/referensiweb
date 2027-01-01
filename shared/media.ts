import { MODELS } from './models.ts'
import type { ModelName } from './models.ts'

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
  /** First frame of a clip. */
  poster?: string
  /** What the class talks about after a clip. */
  ask?: string
  parts?: Part[]
}
/** The picture that stands for an IFP: a delivered cover, or a still of its first 3D scene. */
export const coverOf = (i: { media?: Media[]; models?: readonly ModelName[] | undefined }): { url: string; alt: string; thumb?: string } | undefined => {
  const m = i.media?.find((x) => x.slot === 'cover'), name = i.models?.[0]
  return m ?? (name ? { url: stillOf(name), alt: MODELS[name].alt } : undefined)
}
export const stillOf = (name: ModelName) => `/stills/${name}.webp`
export interface Part { id: string; name: string; note: string; at?: [number, number, number] }
