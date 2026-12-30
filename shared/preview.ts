import { GENERATORS } from './generators.ts'
import { seeded } from './generators.ts'
import type { Ifp } from './ifp.ts'
import { coverOf } from './media.ts'

/** A real piece of the content, shown on the catalogue card. */
export type Preview =
  | { kind: 'question'; q: string; options: string[] }
  | { kind: 'groups'; groups: { name: string; items: string[] }[] }
  | { kind: 'terms'; terms: { term: string; meaning: string }[] }
  | { kind: 'steps'; steps: string[] }
  | { kind: 'image'; url: string; alt: string }
  | { kind: 'lab' | 'tool'; name: string }

export function previewOf(i: Ifp): Preview {
  const cover = coverOf(i)
  if (cover) return { kind: 'image', url: cover.thumb ?? cover.url, alt: cover.alt }
  if (i.lab) return { kind: 'lab', name: i.lab }
  if (i.tool) return { kind: 'tool', name: i.tool }
  const q = i.questions[0]
  if (q) return { kind: 'question', q: q.q, options: [...q.options].sort((a, b) => a.localeCompare(b, 'id')) }
  if (i.generator) {
    const r = seeded([...i.id].reduce((h, c) => h * 31 + c.charCodeAt(0) | 0, 7))
    for (let k = 0; k < 20; k++) { const m = GENERATORS[i.generator]!.make(r); if (!m.figure) return { kind: 'question', q: m.q, options: [m.a, ...m.wrong].sort((a, b) => a.localeCompare(b, 'id')) } }
  }
  if (i.groups.length) { const s = i.groups[0]!.set; return { kind: 'groups', groups: i.groups.filter((g) => g.set === s).slice(0, 2).map((g) => ({ name: g.name, items: g.items.slice(0, 3) })) } }
  if (i.terms.length) return { kind: 'terms', terms: i.terms.slice(0, 3) }
  return { kind: 'steps', steps: i.sequences[0]?.steps.slice(0, 3) ?? [] }
}
