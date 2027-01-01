import type { Ifp } from './ifp.ts'
import { coverOf } from './media.ts'

/** A real piece of the content, shown on the catalogue card. */
export type Preview = { kind: 'image'; url: string; alt: string } | { kind: 'words'; words: string[] }

const short = (s: string) => s.trim().slice(0, 14)
const STOP = new Set(['dan', 'yang', 'dari', 'untuk', 'dengan', 'pada', 'atau', 'ini', 'itu', 'lalu', 'agar', 'serta', 'juga', 'the', 'and'])
const bits = (s: string) => s.split(/[^\p{L}\p{N}'’-]+/u).filter((w) => w.length > 2 && !STOP.has(w.toLowerCase()))
const three = (xs: string[]) => [...new Set(xs.map(short).filter(Boolean))].sort((a, b) => a.length - b.length || a.localeCompare(b, 'id')).slice(0, 3)

export function previewOf(i: Ifp): Preview {
  const cover = coverOf(i)
  if (cover) return { kind: 'image', url: cover.thumb ?? cover.url, alt: cover.alt }
  const named = i.terms.length
    ? i.terms.map((t) => t.term)
    : i.groups.length
      ? i.groups.flatMap((g) => g.items)
      : (i.questions[0]?.options ?? i.sequences[0]?.steps ?? [])
  return { kind: 'words', words: three([...named, ...bits(i.summary), ...bits(i.title)]) }
}
