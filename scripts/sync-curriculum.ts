/** Rebuilds content/curriculum from a checkout of arumiworks/kbm. Usage: pnpm curriculum:sync <path to kbm> */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { CurriculumFile } from '../shared/curriculum.ts'

const from = process.argv[2]
if (!from) throw new Error('Pass the path of a kbm checkout')
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'))
let n = 0
for (const file of readdirSync(join(from, 'isi/peta')).filter((f) => f.endsWith('.json'))) {
  const map = read(join(from, 'isi/peta', file))
  let cp = { capaian: [] as { kode: string; fase: string; elemen: string; teks: string }[] }
  try {
    cp = read(join(from, 'isi/capaian', file))
  } catch {
    /* local content subjects have no national outcomes */
  }
  const out: CurriculumFile = {
    code: map.kode,
    name: map.nama,
    kind: map.jenis,
    levels: map.jenjang,
    topics: map.topik.map((t: any) => ({
      code: t.kode,
      subject: map.kode,
      grade: t.kelas,
      semester: t.semester,
      title: t.judul,
      hours: t.jp,
      goals: t.tujuan,
      outcomes: t.cp ?? [],
      ...(t.catatan ? { note: t.catatan.teks } : {}),
    })),
    outcomes: cp.capaian.map((c) => ({ code: c.kode, phase: c.fase, element: c.elemen, text: c.teks })),
  }
  n += out.topics.length
  writeFileSync(join('content/curriculum', file), JSON.stringify(out, null, 1) + '\n')
}
console.log(`${n} topics written.`)
