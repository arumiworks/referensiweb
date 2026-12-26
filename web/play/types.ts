import type { Ifp } from '../../shared/ifp.ts'
export interface Result {
  /** Indexes of the winning teams. Two or more means a tie. */
  winners?: number[]
  /** Big line on the result screen, for example "8 dari 10 jawaban tepat". */
  summary: string
  /** Terms or questions worth discussing again. */
  review?: { q: string; a: string }[]
}
export interface PlayProps {
  ifp: Ifp
  teams: number
  /** Puts one short line in the top bar, such as the round number. */
  setStatus: (s: string) => void
  finish: (r: Result) => void
}
