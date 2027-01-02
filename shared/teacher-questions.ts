import type { Ifp } from './ifp.ts'

/** Questions a teacher types on the board. They stay on that device. */
export const OWN_ID = 'soal-sendiri'
export const STORE_KEY = 'pusat-ifp-own-questions'
export const MAX_QUESTIONS = 40
export const MAX_Q = 220
export const MAX_OPTION = 90
export const MIN_PLAY = 2

export type OwnQuestion = { q: string; options: string[] }

export const clip = (s: string, max: number) => s.slice(0, max)

export function filledOptions(options: readonly string[]): string[] {
  return options.map((o) => o.trim()).filter(Boolean)
}

/** Indonesian line for the teacher, or null when the question can be saved. */
export function problemOf(item: OwnQuestion): string | null {
  const q = item.q.trim()
  const options = filledOptions(item.options)
  if (!q) return 'Tulis soalnya dulu.'
  if (q.length > MAX_Q) return 'Soalnya terlalu panjang. Pendekkan, lalu simpan lagi.'
  if (options.length < 2) return 'Isi paling sedikit dua jawaban yang berbeda.'
  if (options.length > 4) return 'Pakai paling banyak empat jawaban.'
  if (options.some((o) => o.length > MAX_OPTION)) return 'Salah satu jawaban terlalu panjang. Pendekkan, lalu simpan lagi.'
  if (new Set(options).size !== options.length) return 'Setiap jawaban harus berbeda.'
  return null
}

export function readyQuestion(item: OwnQuestion): OwnQuestion | null {
  if (problemOf(item)) return null
  return { q: item.q.trim(), options: filledOptions(item.options) }
}

export function parseStore(raw: string | null): OwnQuestion[] {
  if (!raw) return []
  try {
    const data = JSON.parse(raw) as unknown
    const list = Array.isArray(data)
      ? data
      : data && typeof data === 'object' && Array.isArray((data as { questions?: unknown }).questions)
        ? (data as { questions: unknown[] }).questions
        : []
    const out: OwnQuestion[] = []
    for (const row of list) {
      if (!row || typeof row !== 'object') continue
      const q = typeof (row as OwnQuestion).q === 'string' ? (row as OwnQuestion).q : ''
      const options = Array.isArray((row as OwnQuestion).options) ? (row as OwnQuestion).options.filter((o): o is string => typeof o === 'string') : []
      const ready = readyQuestion({ q, options })
      if (ready) out.push(ready)
      if (out.length >= MAX_QUESTIONS) break
    }
    return out
  } catch {
    return []
  }
}

export function canPlay(questions: readonly OwnQuestion[]): boolean {
  return questions.length >= MIN_PLAY
}

/** A pack the quiz and tug engines can read. It is not stored in the catalogue. */
export function ownIfp(questions: readonly OwnQuestion[]): Ifp {
  return {
    id: OWN_ID,
    title: 'Soal sendiri',
    summary: 'Soal yang guru ketik di papan ini.',
    subject: 'umum',
    grades: [],
    topics: [],
    terms: [],
    questions: questions.map((q) => ({ q: q.q, options: q.options })),
    groups: [],
    sequences: [],
    status: 'draft',
  }
}
