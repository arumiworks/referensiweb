/** Kept free of zod, so the pages can import it without the validator. */
import type { Ifp } from './ifp.ts'
import type { Media } from './media.ts'
import { countQuestions } from './questions.ts'

export const LABS = ['circuit', 'projectile', 'ph', 'density', 'moon', 'planets', 'pendulum', 'sound', 'mirror', 'pressure', 'thermometer', 'dice', 'stats', 'pythagoras', 'line-graph', 'transform', 'area', 'cuboid', 'angle', 'number-line', 'fraction', 'binary', 'logic', 'sorting', 'lever', 'spring', 'force', 'color-mix', 'matter', 'food-web', 'weight', 'map-scale', 'cipher', 'percent', 'riemann', 'trig', 'recipe', 'zakat', 'fractal', 'eclipse'] as const
export const TOOLS = ['clock', 'balance', 'robot', 'shop', 'slide', 'one-stroke', 'pipes', 'congklak', 'ships', 'trace', 'music', 'wheel', 'odd-one', 'doodle'] as const

export type Mode = keyof typeof MODES
export const MODES = {
  lab: { name: 'Laboratorium', about: 'Ubah nilainya, amati, lalu selesaikan misinya.', kind: 'jelajah', teams: [1, 1], minutes: 15 },
  tool: { name: 'Papan alat', about: 'Dimainkan langsung di papan dengan sentuhan.', kind: 'jelajah', teams: [1, 1], minutes: 15 },
  model: { name: 'Jelajah 3D', about: 'Putar benda tiga dimensi, kenali bagiannya, lalu tebak.', kind: 'jelajah', teams: [1, 1], minutes: 10 },
  clip: { name: 'Tayangan', about: 'Tonton video pendek, lalu bahas bersama.', kind: 'jelajah', teams: [1, 1], minutes: 5 },
  cards: { name: 'Kartu jelajah', about: 'Buka kartu satu per satu dan bahas isinya.', kind: 'jelajah', teams: [1, 1], minutes: 10 },
  quiz: { name: 'Kuis kilat', about: 'Sepuluh soal pilihan ganda untuk seluruh kelas.', kind: 'soal', teams: [1, 1], minutes: 8 },
  tug: { name: 'Tarik tambang', about: 'Dua tim menjawab serentak untuk menarik tali.', kind: 'soal', teams: [2, 2], minutes: 8 },
  race: { name: 'Balap karung', about: 'Dua sampai empat tim melompat maju tiap jawaban benar.', kind: 'soal', teams: [2, 4], minutes: 10 },
  climb: { name: 'Panjat pinang', about: 'Jawaban benar menaikkan tim, jawaban keliru membuat merosot.', kind: 'soal', teams: [2, 4], minutes: 10 },
  balloon: { name: 'Balon jawaban', about: 'Letuskan balon yang membawa jawaban benar.', kind: 'soal', teams: [1, 1], minutes: 5 },
  lane: { name: 'Lari tiga jalur', about: 'Pindah ke jalur dengan jawaban benar sebelum gerbang tiba.', kind: 'soal', teams: [1, 1], minutes: 5 },
  snakes: { name: 'Ular tangga', about: 'Jawab dulu, baru lempar dadu dan jalan.', kind: 'soal', teams: [2, 4], minutes: 15 },
  boxes: { name: 'Kotak misteri', about: 'Pilih kotak, jawab soalnya, lalu lihat hadiahnya.', kind: 'soal', teams: [2, 4], minutes: 12 },
  ladder: { name: 'Tangga juara', about: 'Dua belas anak tangga dengan tiga bantuan.', kind: 'soal', teams: [1, 1], minutes: 12 },
  grid: { name: 'Rebut petak', about: 'Dua tim merebut tiga petak sebaris.', kind: 'soal', teams: [2, 2], minutes: 10 },
  memory: { name: 'Kartu ingatan', about: 'Temukan pasangan istilah dan artinya.', kind: 'istilah', teams: [1, 4], minutes: 8 },
  match: { name: 'Jodohkan', about: 'Hubungkan istilah dengan artinya.', kind: 'istilah', teams: [1, 1], minutes: 6 },
  unscramble: { name: 'Susun huruf', about: 'Susun huruf acak menjadi istilah dari petunjuk.', kind: 'kata', teams: [1, 1], minutes: 8 },
  wordsearch: { name: 'Cari kata', about: 'Temukan istilah yang tersembunyi di kotak huruf.', kind: 'kata', teams: [1, 1], minutes: 10 },
  crossword: { name: 'Teka-teki silang', about: 'Isi kotak silang dari petunjuk mendatar dan menurun.', kind: 'kata', teams: [1, 1], minutes: 15 },
  secret: { name: 'Kata rahasia', about: 'Tebak satu istilah dalam enam kesempatan.', kind: 'kata', teams: [1, 1], minutes: 8 },
  sort: { name: 'Pilah', about: 'Masukkan tiap kartu ke kelompok yang tepat.', kind: 'susun', teams: [1, 1], minutes: 8 },
  order: { name: 'Urutkan', about: 'Susun langkah atau peristiwa dari awal sampai akhir.', kind: 'susun', teams: [1, 1], minutes: 6 },
} as const satisfies Record<string, { name: string; about: string; kind: string; teams: readonly [number, number]; minutes: number }>

/** Letters only, so the word fits an on-screen keyboard. */
export const wordOf = (term: string) => {
  const w = term.toUpperCase()
  return /^[A-Z]{3,10}$/.test(w) ? w : null
}

/** Ways to play are derived from the content, never listed by hand. */
export function modesOf(i: Pick<Ifp, 'terms' | 'questions' | 'groups' | 'sequences'> & { generator?: string | undefined; lab?: string | undefined; tool?: string | undefined; models?: readonly string[] | undefined; media?: Media[] | undefined }): Mode[] {
  const out: Mode[] = []
  if (i.lab) out.push('lab')
  if (i.tool) out.push('tool')
  if (i.models?.length || i.media?.some((m) => m.slot === 'model')) out.push('model')
  if (i.media?.some((m) => m.slot === 'clip')) out.push('clip')
  if (i.terms.length >= 4) out.push('cards')
  if (i.groups.length >= 2) out.push('sort')
  if (i.sequences.length) out.push('order')
  if (countQuestions(i) >= 5) out.push('tug', 'race', 'climb', 'balloon', 'lane', 'quiz', 'snakes', 'boxes', 'ladder', 'grid')
  if (i.terms.length >= 6) out.push('memory', 'match')
  const words = i.terms.filter((t) => wordOf(t.term)).length
  if (words >= 4) out.push('unscramble', 'wordsearch', 'crossword')
  if (i.terms.some((t) => (wordOf(t.term)?.length ?? 0) >= 4)) out.push('secret')
  return out
}

/** Everything that has its own picture in the app: each way to play, each laboratory and each board tool. */
export type GameKey = Exclude<Mode, 'lab' | 'tool'> | `lab-${(typeof LABS)[number]}` | `tool-${(typeof TOOLS)[number]}`
export const GAME_KEYS: readonly GameKey[] = [
  ...(Object.keys(MODES) as Mode[]).filter((m): m is Exclude<Mode, 'lab' | 'tool'> => m !== 'lab' && m !== 'tool'),
  ...LABS.map((l) => `lab-${l}` as const), ...TOOLS.map((t) => `tool-${t}` as const),
]
/** Which picture stands for a way to play of one IFP. */
export const gameKeyOf = (mode: Mode, i: { lab?: string | undefined; tool?: string | undefined }): GameKey => (mode === 'lab' ? `lab-${i.lab}` : mode === 'tool' ? `tool-${i.tool}` : mode) as GameKey
