import type { Figure, Rng } from './generators.ts'
import { GENERATORS } from './generators.ts'
import type { Ifp } from './ifp.ts'

export interface Question {
  q: string
  hint?: string
  options: string[]
  answer: string
  figure?: Figure
}

export const shuffle = <T>(xs: readonly T[], r: Rng): T[] => {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}
type Content = Pick<Ifp, 'terms' | 'questions' | 'groups' | 'media'> & { generator?: string | undefined }

/** Questions that exist in the content, written or derived from terms and groups. */
export function fixedQuestions(i: Content, r: Rng): Question[] {
  const out: Question[] = i.questions.map((q) => ({ q: q.q, answer: q.options[0]!, options: shuffle(q.options, r) }))
  if (i.terms.length >= 4)
    for (const t of i.terms) {
      const others = shuffle(
        i.terms.filter((x) => x !== t),
        r,
      ).slice(0, 3)
      out.push({
        q: t.meaning,
        hint: 'Pilih istilah yang cocok',
        answer: t.term,
        options: shuffle(
          [t, ...others].map((x) => x.term),
          r,
        ),
      })
    }
  // A delivered picture of a word becomes a picture question by itself.
  if (i.terms.length >= 4)
    for (const m of i.media ?? []) {
      if (m.slot !== 'term') continue
      const others = shuffle(
        i.terms.filter((x) => x.term !== m.term),
        r,
      )
        .slice(0, 3)
        .map((x) => x.term)
      out.push({ q: 'Gambar apa ini?', answer: m.term!, options: shuffle([m.term!, ...others], r), figure: { kind: 'image', url: m.url } })
    }
  for (const g of i.groups) {
    const names = i.groups.filter((x) => x.set === g.set).map((x) => x.name)
    if (names.length < 2) continue
    for (const item of g.items)
      out.push({
        q: item,
        hint: 'Termasuk kelompok mana?',
        answer: g.name,
        options: shuffle(
          [
            g.name,
            ...shuffle(
              names.filter((n) => n !== g.name),
              r,
            ).slice(0, 3),
          ],
          r,
        ),
      })
  }
  return out
}
export const countQuestions = (i: Content) => (i.generator ? Infinity : fixedQuestions(i, () => 0.5).length)

/** Never runs out: reshuffles when every question has been used. Mixes the generator with written questions. */
export function questionMaker(i: Content, r: Rng = Math.random): () => Question {
  const gen = i.generator ? GENERATORS[i.generator] : undefined
  let pool: Question[] = []
  let last = ''
  const refill = () => {
    const written = shuffle(fixedQuestions({ ...i, terms: [], groups: [], media: [] }, r), r)
    const derived = shuffle(fixedQuestions({ ...i, questions: [] }, r), r)
    pool = []
    // Written questions ask for more thinking, so they alternate with the derived ones from the start.
    while (written.length || derived.length) {
      const a = written.pop()
      const b = derived.pop()
      if (a) pool.push(a)
      if (b) pool.push(b)
    }
    pool.reverse()
  }
  const made = (): Question => {
    const m = gen!.make(r)
    return { q: m.q, answer: m.a, options: shuffle([m.a, ...m.wrong], r), ...(m.figure ? { figure: m.figure } : {}) }
  }
  const fixed = countQuestions({ ...i, generator: undefined }) > 0
  return () => {
    for (let tries = 0; ; tries++) {
      let q: Question
      if (gen && (!fixed || r() < 0.5)) q = made()
      else {
        if (!pool.length) refill()
        q = pool.pop()!
      }
      const key = q.q + JSON.stringify(q.figure ?? '')
      if (key !== last || tries > 5) {
        last = key
        return q
      }
    }
  }
}
