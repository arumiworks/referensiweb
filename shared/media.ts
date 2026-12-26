/** A picture, clip or 3D model that another agent delivered in visuals/out. Built by scripts/visuals.ts, never written by hand. */
export interface Media {
  id: string
  /** cover: catalogue card and start screen. term: the picture of one word. clip: a short video. model: a 3D object to turn. */
  slot: 'cover' | 'term' | 'clip' | 'model'
  url: string
  alt: string
  /** The word this picture shows, for `term`. */
  term?: string
  /** First frame of a clip. */
  poster?: string
  /** What the class talks about after a clip. */
  ask?: string
  parts?: Part[]
}
export interface Part { id: string; name: string; note: string; at?: [number, number, number] }
