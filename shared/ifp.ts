import { z } from 'zod'
import { GENERATORS } from './generators.ts'
import type { Media } from './media.ts'
import { MODEL_NAMES } from './models.ts'
import { LABS, TOOLS } from './modes.ts'
import { SUBJECT_KEYS } from './subjects.ts'

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
const text = z.string().trim().min(1)

export const IfpSchema = z.strictObject({
  $schema: z.string().optional(),
  id,
  title: text.max(60),
  summary: text.max(180),
  subject: z.enum(SUBJECT_KEYS),
  /** 0 = PAUD, 1 to 9 = SD/MI and SMP/MTs, 10 to 12 = enrichment. Empty = any grade. */
  grades: z.array(z.number().int().min(0).max(12)),
  /** Topic codes from content/curriculum. Empty when the IFP has no curriculum link. */
  topics: z.array(text),
  /** Vocabulary or concepts. Feeds cards, memory, matching, word games and quizzes. */
  terms: z.array(z.strictObject({ term: text.max(48), meaning: text.max(150) })).default([]),
  /** Multiple choice. The first option is the right one, the player sees them shuffled. */
  questions: z.array(z.strictObject({ q: text.max(220), options: z.array(text.max(90)).min(2).max(4) })).default([]),
  /** Groups with the same `set` are played together. */
  groups: z.array(z.strictObject({ set: z.number().int().min(1).default(1), name: text.max(40), items: z.array(text.max(48)).min(1) })).default([]),
  sequences: z.array(z.strictObject({ title: text.max(90), steps: z.array(text.max(130)).min(3).max(9) })).default([]),
  /** Endless questions made by code in shared/generators.ts. */
  generator: z.enum(Object.keys(GENERATORS) as [string, ...string[]]).optional(),
  lab: z.enum(LABS).optional(),
  tool: z.enum(TOOLS).optional(),
  /** 3D scenes made in code, see shared/models.ts. */
  models: z.array(z.enum(MODEL_NAMES)).min(1).optional(),
  /** Shown to the teacher when a fact, rule or value can differ or change. */
  note: z.string().max(240).optional(),
  /** `draft` until a named teacher has reviewed it. Agents never set `reviewed`. */
  status: z.enum(['draft', 'reviewed']).default('draft'),
  reviewer: z.string().optional(),
})
/** `media` is added while building, from visuals/. It is never in the JSON file. */
export type Ifp = z.infer<typeof IfpSchema> & { media?: Media[] }

/** One listing on a site the owner pointed at, and which of our IFPs covers the same need. */
export const SourceSchema = z.strictObject({
  title: text,
  subject: z.string(),
  /** `same`: same topic and a similar way to play. `topic`: same topic, played differently. `none`: not covered, see `why`. */
  fit: z.enum(['same', 'topic', 'none']),
  ifp: z.string().optional(),
  mode: z.string().optional(),
  why: z.string().optional(),
})
export type Source = z.infer<typeof SourceSchema>
export const SourceFileSchema = z.strictObject({ site: text, url: z.url(), checked: z.iso.date(), note: z.string().optional(), items: z.array(SourceSchema) })
