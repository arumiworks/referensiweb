/** Endless question makers. Every maker returns the right answer plus believable wrong ones. */
export interface Made {
  q: string
  a: string
  wrong: string[]
  figure?: Figure
}
export type Figure =
  | { kind: 'count'; thing: CountThing; n: number }
  | { kind: 'clock'; h: number; m: number }
  | { kind: 'image'; url: string }
  /** `n` equal units laid end to end under a thing. `shown` draws only the first ones, for estimating. */
  | { kind: 'span'; thing: 'pensil' | 'pita' | 'lidi'; unit: 'klip' | 'kubus'; n: number; shown?: number }
  /** Ribbons A, B and C that start at the same line. */
  | { kind: 'ribbons'; lengths: number[] }
  /** Rods of ten cubes and loose cubes. */
  | { kind: 'tens'; tens: number; ones: number }
  | { kind: 'marbles'; n: number; seed: number }
  /** A pencil above a 12 cm ruler, from one mark to another. */
  | { kind: 'ruler'; from: number; to: number }
  /** A kitchen scale of 1 kg. */
  | { kind: 'scale'; grams: number }
export type Rng = () => number
type Maker = (r: Rng) => Made

const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1))
const pick = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!
export const id = (n: number, max = 3) => n.toLocaleString('id-ID', { maximumFractionDigits: max }).replace('-', '−')
const rp = (n: number) => `Rp${id(n)}`
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
const frac = (p: number, q: number) => {
  const g = gcd(p, q)
  return q / g === 1 ? `${p / g}` : `${p / g}/${q / g}`
}

/** Wrong answers near the right one, never equal to it. */
function near(r: Rng, a: number, step = 1, fmt: (n: number) => string = id, min = -Infinity): string[] {
  const s = new Set<number>()
  for (let i = 0; s.size < 3 && i < 60; i++) {
    const d = pick(r, [1, 2, 3, 5, 10]) * step * (r() < 0.5 ? -1 : 1)
    const v = Math.round((a + d) * 1000) / 1000
    if (v >= min && v !== a) s.add(v)
  }
  for (let k = 1; s.size < 3; k++) s.add(a + k * step * 4)
  return [...s].map(fmt)
}
const num = (r: Rng, q: string, a: number, step = 1, min = 0, fmt = id): Made => ({ q, a: fmt(a), wrong: near(r, a, step, fmt, min) })
const uniq = (a: string, xs: string[]) => [...new Set(xs)].filter((x) => x !== a).slice(0, 3)

/** The same items in random order. */
const mix = <T>(r: Rng, xs: readonly T[]): T[] =>
  xs
    .map((x) => [r(), x] as const)
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1])
const DIGITS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']
/** Reads a whole number from 0 to 1.000.000 aloud, the Indonesian way. */
export function terbilang(n: number): string {
  if (n < 10) return DIGITS[n]!
  if (n === 10) return 'sepuluh'
  if (n === 11) return 'sebelas'
  if (n < 20) return `${DIGITS[n - 10]} belas`
  const [size, word] = n < 100 ? [10, 'puluh'] : n < 1000 ? [100, 'ratus'] : n < 1e6 ? [1000, 'ribu'] : [1e6, 'juta']
  const head = Math.floor(n / size),
    rest = n % size
  // "seratus" and "seribu", but "satu juta".
  const start = head === 1 && size < 1e6 ? `se${word}` : `${terbilang(head)} ${word}`
  return rest ? `${start} ${terbilang(rest)}` : start
}
const PLACES = ['satuan', 'puluhan', 'ratusan', 'ribuan', 'puluh ribuan', 'ratus ribuan']

export const COUNT_THINGS = ['apple', 'fish', 'star', 'banana', 'chick', 'flower', 'bicycle', 'ball', 'mango', 'butterfly'] as const
export type CountThing = (typeof COUNT_THINGS)[number]

export const GENERATORS: Record<string, { name: string; make: Maker }> = {
  'count-10': {
    name: 'Membilang sampai 10',
    make: (r) => {
      const n = int(r, 1, 10)
      return { ...num(r, 'Ada berapa gambar?', n, 1, 1), figure: { kind: 'count', thing: pick(r, COUNT_THINGS), n } }
    },
  },
  'compare-20': {
    name: 'Membandingkan bilangan',
    make: (r) => {
      const a = int(r, 1, 20),
        b = int(r, 1, 20)
      const s = a > b ? 'lebih dari' : a < b ? 'kurang dari' : 'sama dengan'
      return { q: `${a} … ${b}`, a: s, wrong: uniq(s, ['lebih dari', 'kurang dari', 'sama dengan']) }
    },
  },
  'add-10': {
    name: 'Penjumlahan sampai 10',
    make: (r) => {
      const a = int(r, 1, 8),
        b = int(r, 1, 10 - a)
      return num(r, `${a} + ${b} = …`, a + b)
    },
  },
  'sub-10': {
    name: 'Pengurangan sampai 10',
    make: (r) => {
      const a = int(r, 2, 10),
        b = int(r, 1, a)
      return num(r, `${a} − ${b} = …`, a - b)
    },
  },
  'addsub-20': {
    name: 'Tambah kurang sampai 20',
    make: (r) => {
      const a = int(r, 6, 19)
      return r() < 0.5
        ? (() => {
            const b = int(r, 1, 20 - a)
            return num(r, `${a} + ${b} = …`, a + b)
          })()
        : (() => {
            const b = int(r, 1, a)
            return num(r, `${a} − ${b} = …`, a - b)
          })()
    },
  },
  'addsub-100': {
    name: 'Tambah kurang sampai 100',
    make: (r) => {
      const a = int(r, 21, 89)
      if (r() < 0.5) {
        const b = int(r, 5, 100 - a)
        return num(r, `${a} + ${b} = …`, a + b, 1)
      }
      const b = int(r, 5, a - 1)
      return num(r, `${a} − ${b} = …`, a - b)
    },
  },
  'addsub-10000': {
    name: 'Tambah kurang bilangan besar',
    make: (r) => {
      const a = int(r, 1200, 7900)
      if (r() < 0.5) {
        const b = int(r, 150, 10000 - a)
        return num(r, `${id(a)} + ${id(b)} = …`, a + b, 10)
      }
      const b = int(r, 150, a - 100)
      return num(r, `${id(a)} − ${id(b)} = …`, a - b, 10)
    },
  },
  'place-value': {
    name: 'Nilai tempat',
    make: (r) => {
      const d = [int(r, 1, 9), int(r, 0, 9), int(r, 0, 9), int(r, 0, 9)]
      const places = ['ribuan', 'ratusan', 'puluhan', 'satuan']
      const i = int(r, 0, 3)
      const n = d.reduce((x, y) => x * 10 + y, 0)
      const a = d[i]!
      const others = uniq(String(a), [...d.map(String), ...'0123456789'.split('')])
      return { q: `Angka yang menempati ${places[i]} pada ${id(n)} adalah …`, a: String(a), wrong: others }
    },
  },
  multiply: {
    name: 'Perkalian dasar',
    make: (r) => {
      const a = int(r, 2, 10),
        b = int(r, 2, 10)
      return { q: `${a} × ${b} = …`, a: id(a * b), wrong: uniq(id(a * b), [id(a * (b + 1)), id(a * (b - 1)), id((a + 1) * b), id(a * b + 10), id(a + b)]) }
    },
  },
  divide: {
    name: 'Pembagian dasar',
    make: (r) => {
      const a = int(r, 2, 10),
        b = int(r, 2, 10)
      return num(r, `${a * b} : ${b} = …`, a, 1, 1)
    },
  },
  mixed: {
    name: 'Operasi hitung campuran',
    make: (r) => {
      const a = int(r, 2, 20),
        b = int(r, 2, 9),
        c = int(r, 2, 9)
      return r() < 0.5
        ? { q: `${a} + ${b} × ${c} = …`, a: id(a + b * c), wrong: uniq(id(a + b * c), [id((a + b) * c), id(a + b + c), id(a * b + c), id(a + b * c + 2)]) }
        : {
            q: `(${a} + ${b}) × ${c} = …`,
            a: id((a + b) * c),
            wrong: uniq(id((a + b) * c), [id(a + b * c), id(a * c + b), id((a + b) * c + c), id((a + b) * c - 1)]),
          }
    },
  },
  pattern: {
    name: 'Pola bilangan',
    make: (r) => {
      const s = int(r, 1, 20),
        d = int(r, 2, 9)
      const xs = [0, 1, 2, 3].map((k) => s + k * d)
      return num(r, `Lanjutkan pola: ${xs.join(', ')}, …`, s + 4 * d)
    },
  },
  'nth-term': {
    name: 'Rumus pola bilangan',
    make: (r) => {
      const b = int(r, 1, 9),
        d = int(r, 2, 7),
        n = int(r, 6, 20)
      return num(r, `Pola ${b}, ${b + d}, ${b + 2 * d}, … Bilangan ke-${n} adalah …`, b + (n - 1) * d, d)
    },
  },
  money: {
    name: 'Uang kembalian',
    make: (r) => {
      const price = int(r, 3, 45) * 500
      const pay = [5000, 10000, 20000, 50000].find((x) => x > price)!
      return num(r, `Belanja ${rp(price)}, dibayar ${rp(pay)}. Kembaliannya …`, pay - price, 500, 500, rp)
    },
  },
  time: {
    name: 'Membaca jam',
    make: (r) => {
      const h = int(r, 1, 12),
        m = pick(r, [0, 15, 30, 45, 10, 20, 40, 50])
      const f = (x: number, y: number) => `${String(((x + 11) % 12) + 1).padStart(2, '0')}.${String(y).padStart(2, '0')}`
      const a = f(h, m)
      return { q: 'Pukul berapa?', a, wrong: uniq(a, [f(h + 1, m), f(h, (m + 30) % 60), f(h - 1, m), f(h, (m + 15) % 60)]), figure: { kind: 'clock', h, m } }
    },
  },
  'fraction-equal': {
    name: 'Pecahan senilai',
    make: (r) => {
      const q = int(r, 2, 8),
        p = int(r, 1, q - 1),
        k = int(r, 2, 5)
      const g = gcd(p, q)
      const a = `${(p / g) * k}/${(q / g) * k}`
      return {
        q: `Pecahan yang senilai dengan ${p / g}/${q / g} adalah …`,
        a,
        wrong: uniq(a, [`${(p / g) * k + 1}/${(q / g) * k}`, `${(p / g) * k}/${(q / g) * k + 1}`, `${p / g + k}/${q / g + k}`]),
      }
    },
  },
  'fraction-add': {
    name: 'Penjumlahan pecahan',
    make: (r) => {
      const q1 = int(r, 2, 6),
        q2 = r() < 0.4 ? q1 : int(r, 2, 6),
        p1 = int(r, 1, q1 - 1),
        p2 = int(r, 1, q2 - 1)
      const a = frac(p1 * q2 + p2 * q1, q1 * q2)
      return {
        q: `${p1}/${q1} + ${p2}/${q2} = …`,
        a,
        wrong: uniq(a, [frac(p1 + p2, q1 + q2), frac(p1 * q2 + p2 * q1 + 1, q1 * q2), frac(p1 * p2, q1 * q2), frac(p1 * q2 + p2 * q1, q1 * q2 + 1)]),
      }
    },
  },
  decimal: {
    name: 'Pecahan dan desimal',
    make: (r) => {
      const [f, d] = pick(r, [
        ['1/2', 0.5],
        ['1/4', 0.25],
        ['3/4', 0.75],
        ['1/5', 0.2],
        ['2/5', 0.4],
        ['3/5', 0.6],
        ['4/5', 0.8],
        ['1/8', 0.125],
        ['3/8', 0.375],
        ['1/10', 0.1],
        ['7/10', 0.7],
        ['9/20', 0.45],
      ] as const)
      const a = id(d)
      return { q: `Bentuk desimal dari ${f} adalah …`, a, wrong: uniq(a, [id(d + 0.1), id(d / 10, 4), id(d + 0.05), id(1 - d + 0.02)]) }
    },
  },
  percent: {
    name: 'Persentase',
    make: (r) => {
      const p = pick(r, [10, 20, 25, 30, 40, 50, 60, 75, 80]),
        n = int(r, 2, 20) * 20
      return num(r, `${p}% dari ${id(n)} adalah …`, (p * n) / 100, 2)
    },
  },
  discount: {
    name: 'Diskon',
    make: (r) => {
      const p = pick(r, [10, 20, 25, 30, 50]),
        n = int(r, 2, 20) * 10000
      const a = n - (p * n) / 100
      return {
        q: `Harga ${rp(n)}, diskon ${p}%. Yang dibayar …`,
        a: rp(a),
        wrong: uniq(rp(a), [rp((p * n) / 100), rp(n - p * 100), rp(a + 5000), rp(a - 2000)]),
      }
    },
  },
  interest: {
    name: 'Bunga tunggal',
    make: (r) => {
      const m = int(r, 1, 10) * 1000000,
        p = pick(r, [4, 5, 6, 8, 10, 12]),
        b = pick(r, [3, 6, 9, 12])
      const a = (m * p * b) / 1200
      return {
        q: `Tabungan ${rp(m)}, bunga tunggal ${p}% per tahun. Bunga selama ${b} bulan …`,
        a: rp(a),
        wrong: uniq(rp(a), [rp(a * 2), rp((m * p) / 100 + 1000), rp(a + 10000), rp(a / 2)]),
      }
    },
  },
  integers: {
    name: 'Bilangan bulat',
    make: (r) => {
      const a = int(r, -15, 15),
        b = int(r, -15, 15)
      const s = (x: number) => (x < 0 ? `(${id(x)})` : id(x))
      return r() < 0.5 ? num(r, `${id(a)} + ${s(b)} = …`, a + b, 1, -99) : num(r, `${id(a)} − ${s(b)} = …`, a - b, 1, -99)
    },
  },
  'integer-multiply': {
    name: 'Perkalian bilangan bulat',
    make: (r) => {
      const a = int(r, 2, 9) * pick(r, [-1, 1]),
        b = int(r, 2, 9) * pick(r, [-1, 1])
      const v = a * b
      return { q: `${id(a)} × ${b < 0 ? `(${id(b)})` : b} = …`, a: id(v), wrong: uniq(id(v), [id(-v), id(a + b), id(v + Math.abs(a)), id(-v + 1)]) }
    },
  },
  'gcd-lcm': {
    name: 'KPK dan FPB',
    make: (r) => {
      const g = int(r, 2, 6),
        x = pick(r, [2, 3, 5]),
        y = pick(
          r,
          [3, 4, 7].filter((k) => gcd(k, x) === 1),
        )
      const a = g * x,
        b = g * y
      return r() < 0.5
        ? { q: `FPB dari ${a} dan ${b} adalah …`, a: id(g), wrong: uniq(id(g), [id(g * x), id(g + 1), id(g * x * y), id(1)]) }
        : { q: `KPK dari ${a} dan ${b} adalah …`, a: id(g * x * y), wrong: uniq(id(g * x * y), [id(a * b), id(g), id(g * x * y + g), id(a + b)]) }
    },
  },
  'perimeter-area': {
    name: 'Keliling dan luas',
    make: (r) => {
      const p = int(r, 5, 20),
        l = int(r, 2, p - 1)
      const K = 2 * (p + l),
        L = p * l
      return r() < 0.5
        ? {
            q: `Persegi panjang ${p} cm × ${l} cm. Luasnya …`,
            a: `${id(L)} cm²`,
            wrong: uniq(`${id(L)} cm²`, [`${id(K)} cm²`, `${id(p + l)} cm²`, `${id(L + p)} cm²`]),
          }
        : {
            q: `Persegi panjang ${p} cm × ${l} cm. Kelilingnya …`,
            a: `${id(K)} cm`,
            wrong: uniq(`${id(K)} cm`, [`${id(L)} cm`, `${id(p + l)} cm`, `${id(K + 2)} cm`]),
          }
    },
  },
  'triangle-area': {
    name: 'Luas segitiga dan jajar genjang',
    make: (r) => {
      const a = int(r, 2, 10) * 2,
        t = int(r, 3, 12)
      const tri = r() < 0.5
      const v = tri ? (a * t) / 2 : a * t
      const s = `${id(v)} cm²`
      return {
        q: `${tri ? 'Segitiga' : 'Jajar genjang'} dengan alas ${a} cm dan tinggi ${t} cm. Luasnya …`,
        a: s,
        wrong: uniq(s, [`${id(tri ? a * t : (a * t) / 2)} cm²`, `${id(a + t)} cm²`, `${id(v + a)} cm²`]),
      }
    },
  },
  volume: {
    name: 'Volume kubus dan balok',
    make: (r) => {
      const p = int(r, 2, 10),
        l = int(r, 2, 8),
        t = int(r, 2, 8)
      const v = p * l * t,
        s = `${id(v)} cm³`
      return {
        q: `Balok ${p} cm × ${l} cm × ${t} cm. Volumenya …`,
        a: s,
        wrong: uniq(s, [`${id(p * l + t)} cm³`, `${id(2 * (p * l + l * t + p * t))} cm³`, `${id(v + p * l)} cm³`]),
      }
    },
  },
  solids: {
    name: 'Tabung, kerucut, dan bola',
    make: (r) => {
      const R = pick(r, [7, 14, 21]),
        t = pick(r, [3, 6, 9, 12])
      const k = pick(r, ['tabung', 'kerucut'] as const)
      const tab = (22 / 7) * R * R * t
      const v = k === 'tabung' ? tab : tab / 3
      const s = `${id(v)} cm³`
      return {
        q: `Volume ${k} dengan jari-jari ${R} cm dan tinggi ${t} cm (π = 22/7) adalah …`,
        a: s,
        wrong: uniq(s, [`${id(k === 'tabung' ? tab / 3 : tab)} cm³`, `${id((44 / 7) * R * t)} cm³`, `${id(v * 2)} cm³`]),
      }
    },
  },
  circle: {
    name: 'Keliling dan luas lingkaran',
    make: (r) => {
      const R = pick(r, [7, 14, 21, 28])
      const K = (44 / 7) * R,
        L = (22 / 7) * R * R
      return r() < 0.5
        ? {
            q: `Keliling lingkaran berjari-jari ${R} cm (π = 22/7) adalah …`,
            a: `${id(K)} cm`,
            wrong: uniq(`${id(K)} cm`, [`${id(K / 2)} cm`, `${id(K * 2)} cm`, `${id(L)} cm`]),
          }
        : {
            q: `Luas lingkaran berjari-jari ${R} cm (π = 22/7) adalah …`,
            a: `${id(L)} cm²`,
            wrong: uniq(`${id(L)} cm²`, [`${id(K)} cm²`, `${id(L * 4)} cm²`, `${id(L / 2)} cm²`]),
          }
    },
  },
  angle: {
    name: 'Jenis dan besar sudut',
    make: (r) => {
      if (r() < 0.5) {
        const a = pick(r, [int(r, 10, 85), 90, int(r, 95, 175), 180])
        const s = a < 90 ? 'lancip' : a === 90 ? 'siku-siku' : a < 180 ? 'tumpul' : 'lurus'
        return { q: `Sudut ${a}° termasuk sudut …`, a: s, wrong: uniq(s, ['lancip', 'siku-siku', 'tumpul', 'lurus']) }
      }
      const a = int(r, 20, 160)
      return num(r, `Pelurus dari sudut ${a}° adalah …`, 180 - a, 5, 1, (n) => `${id(n)}°`)
    },
  },
  'triangle-angle': {
    name: 'Sudut segitiga',
    make: (r) => {
      const a = int(r, 25, 80),
        b = int(r, 25, 80)
      return num(r, `Dua sudut segitiga besarnya ${a}° dan ${b}°. Sudut ketiganya …`, 180 - a - b, 5, 1, (n) => `${id(n)}°`)
    },
  },
  ratio: {
    name: 'Rasio dan perbandingan',
    make: (r) => {
      const a = int(r, 1, 5),
        b = pick(
          r,
          [2, 3, 4, 5, 7].filter((x) => gcd(x, a) === 1),
        ),
        k = int(r, 2, 9)
      return num(r, `Perbandingan kelereng Made dan Butet ${a} : ${b}. Kelereng Made ${a * k}, kelereng Butet …`, b * k, 1, 1)
    },
  },
  scale: {
    name: 'Skala peta',
    make: (r) => {
      const s = pick(r, [100000, 200000, 500000, 1000000]),
        c = int(r, 2, 12)
      const km = (s * c) / 100000
      return {
        q: `Skala 1 : ${id(s)}. Jarak di peta ${c} cm, jarak sebenarnya …`,
        a: `${id(km)} km`,
        wrong: uniq(`${id(km)} km`, [`${id(km * 10)} km`, `${id(km / 10)} km`, `${id(km + 5)} km`]),
      }
    },
  },
  speed: {
    name: 'Kecepatan, jarak, waktu',
    make: (r) => {
      const v = int(r, 4, 12) * 5,
        t = int(r, 2, 6)
      const m = int(r, 0, 2)
      return m === 0
        ? num(r, `Bus melaju ${v} km/jam selama ${t} jam. Jaraknya …`, v * t, 5, 1, (n) => `${id(n)} km`)
        : m === 1
          ? num(r, `Jarak ${v * t} km ditempuh dalam ${t} jam. Kecepatannya …`, v, 5, 1, (n) => `${id(n)} km/jam`)
          : num(r, `Jarak ${v * t} km dengan kecepatan ${v} km/jam. Waktunya …`, t, 1, 1, (n) => `${id(n)} jam`)
    },
  },
  'algebra-simplify': {
    name: 'Menyederhanakan aljabar',
    make: (r) => {
      const a = int(r, 2, 9),
        b = int(r, 2, 9),
        c = int(r, 1, 9)
      const s = `${a + b}x + ${c}`
      return {
        q: `Bentuk sederhana ${a}x + ${c} + ${b}x adalah …`,
        a: s,
        wrong: uniq(s, [`${a + b + c}x`, `${a * b}x + ${c}`, `${a + c}x + ${b}`, `${a + b}x`, `${a + b + 1}x + ${c}`]),
      }
    },
  },
  linear: {
    name: 'Persamaan linear satu variabel',
    make: (r) => {
      const x = int(r, -6, 12),
        a = int(r, 2, 9),
        b = int(r, 1, 20)
      return num(r, `${a}x + ${b} = ${id(a * x + b)}. Nilai x adalah …`, x, 1, -99)
    },
  },
  inequality: {
    name: 'Pertidaksamaan linear',
    make: (r) => {
      const x = int(r, 2, 12),
        a = int(r, 2, 6),
        b = int(r, 1, 12)
      const s = `x < ${x}`
      return { q: `Penyelesaian ${a}x + ${b} < ${a * x + b} adalah …`, a: s, wrong: uniq(s, [`x > ${x}`, `x < ${x + b}`, `x = ${x}`]) }
    },
  },
  system: {
    name: 'Sistem persamaan dua variabel',
    make: (r) => {
      const x = int(r, 1, 9),
        y = int(r, 1, 9)
      const s = `x = ${x}, y = ${y}`
      return {
        q: `x + y = ${x + y} dan x − y = ${id(x - y)}. Penyelesaiannya …`,
        a: s,
        wrong: uniq(s, [`x = ${y}, y = ${x}`, `x = ${x + 1}, y = ${y - 1}`, `x = ${x - 1}, y = ${y + 1}`, `x = ${x + 2}, y = ${y}`]),
      }
    },
  },
  function: {
    name: 'Nilai fungsi',
    make: (r) => {
      const a = int(r, 2, 7),
        b = int(r, -8, 8),
        x = int(r, -4, 6)
      return num(r, `f(x) = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}. Nilai f(${id(x)}) adalah …`, a * x + b, 1, -99)
    },
  },
  slope: {
    name: 'Gradien garis',
    make: (r) => {
      const m = pick(r, [-3, -2, -1, 1, 2, 3, 4]),
        x1 = int(r, 0, 4),
        y1 = int(r, 0, 6),
        d = int(r, 1, 4)
      return {
        q: `Gradien garis melalui (${x1}, ${y1}) dan (${x1 + d}, ${id(y1 + m * d)}) adalah …`,
        a: id(m),
        wrong: uniq(id(m), [id(-m), id(m + 1), `${m < 0 ? '−' : ''}1/${Math.abs(m) + 1}`, id(m * d + 7)]),
      }
    },
  },
  powers: {
    name: 'Pangkat dan akar',
    make: (r) => {
      const m = int(r, 0, 2)
      if (m === 0) {
        const a = int(r, 4, 20)
        return { q: `√${a * a} = …`, a: id(a), wrong: uniq(id(a), [id(a + 1), id(a - 1), id((a * a) / 2)]) }
      }
      const sup = (n: number) =>
        String(n)
          .split('')
          .map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])
          .join('')
      if (m === 1) {
        const p = pick(r, [2, 3, 5]),
          a = int(r, 2, 6),
          b = int(r, 2, 5)
        const s = `${p}${sup(a + b)}`
        return { q: `${p}${sup(a)} × ${p}${sup(b)} = …`, a: s, wrong: uniq(s, [`${p}${sup(a * b)}`, `${p * p}${sup(a + b)}`, `${p}${sup(a + b + 1)}`]) }
      }
      const a = int(r, 2, 5),
        n = int(r, 2, 4)
      return { q: `${a}${sup(n)} = …`, a: id(a ** n), wrong: uniq(id(a ** n), [id(a * n), id(a ** n + a), id(n ** a), id(a ** n - 1)]) }
    },
  },
  scientific: {
    name: 'Notasi ilmiah',
    make: (r) => {
      const a = int(r, 11, 99) / 10,
        n = int(r, 3, 8)
      const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹'
      const f = (x: number, e: number) => `${id(x)} × 10${sup[e]}`
      return { q: `Notasi ilmiah dari ${id(Math.round(a * 10 ** n))} adalah …`, a: f(a, n), wrong: uniq(f(a, n), [f(a, n + 1), f(a, n - 1), f(a * 10, n)]) }
    },
  },
  triples: {
    name: 'Teorema Pythagoras',
    make: (r) => {
      const [a, b, c] = pick(r, [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
      ] as const)
      const k = a > 6 ? 1 : int(r, 1, 3)
      return r() < 0.6
        ? num(r, `Sisi siku-siku ${a * k} cm dan ${b * k} cm. Sisi miringnya …`, c * k, 1, 1, (n) => `${id(n)} cm`)
        : num(r, `Sisi miring ${c * k} cm dan satu sisi siku-siku ${a * k} cm. Sisi lainnya …`, b * k, 1, 1, (n) => `${id(n)} cm`)
    },
  },
  average: {
    name: 'Rata-rata, median, modus',
    make: (r) => {
      const m = int(r, 5, 9)
      const d = pick(r, [
        [-2, 0, 1, 1, 0],
        [-1, -1, 0, 2, 0],
        [-3, 1, 1, 1, 0],
        [-2, -2, 2, 1, 1],
      ])
      const xs = d.map((x) => x + m).sort((a, b) => a - b)
      if (r() < 0.5) return num(r, `Data: ${xs.join(', ')}. Rata-ratanya …`, xs.reduce((a, b) => a + b, 0) / 5, 1, 0)
      return num(r, `Data: ${xs.join(', ')}. Mediannya …`, xs[2]!, 1, 0)
    },
  },
  probability: {
    name: 'Peluang',
    make: (r) => {
      const a = int(r, 1, 6),
        b = int(r, 1, 6),
        c = int(r, 1, 4)
      const s = frac(a, a + b + c)
      return {
        q: `Kotak berisi ${a} bola merah, ${b} biru, ${c} hijau. Peluang terambil merah …`,
        a: s,
        wrong: uniq(s, [
          frac(b, a + b + c) === s ? frac(a + 1, a + b + c) : frac(b, a + b + c),
          frac(a, b + c),
          frac(1, a + b + c) === s ? frac(a + 2, a + b + c + 1) : frac(1, a + b + c),
          frac(a + 1, a + b + c + 1),
          '9/10',
        ]),
      }
    },
  },
  binary: {
    name: 'Bilangan biner',
    make: (r) => {
      const n = int(r, 5, 31)
      if (r() < 0.5) return num(r, `Bilangan biner ${n.toString(2)} sama dengan desimal …`, n)
      const s = n.toString(2)
      return {
        q: `Bentuk biner dari ${n} adalah …`,
        a: s,
        wrong: uniq(s, [(n + 1).toString(2), (n - 1).toString(2), (n + 4).toString(2), (n ^ 2).toString(2)]),
      }
    },
  },
  temperature: {
    name: 'Mengubah satuan suhu',
    make: (r) => {
      const c = int(r, 0, 20) * 5
      const u = pick(r, ['K', '°F', '°R'] as const)
      const f = (x: number) => (u === 'K' ? x + 273 : u === '°F' ? (x * 9) / 5 + 32 : (x * 4) / 5)
      const a = `${id(f(c))} ${u}`
      return { q: `${c} °C = …`, a, wrong: uniq(a, [`${id(f(c) + 10)} ${u}`, `${id(f(c + 5) + 3)} ${u}`, `${id(Math.abs(f(c) - 7))} ${u}`]) }
    },
  },
  density: {
    name: 'Massa jenis',
    make: (r) => {
      const v = int(r, 2, 10),
        p = pick(r, [0.5, 0.8, 2, 2.7, 7.8])
      const a = `${id(p)} g/cm³`
      return {
        q: `Massa ${id(p * v)} g dan volume ${v} cm³. Massa jenisnya …`,
        a,
        wrong: uniq(a, [`${id(p * v * v)} g/cm³`, `${id(p + 1)} g/cm³`, `${id(p * 2)} g/cm³`]),
      }
    },
  },
  ohm: {
    name: 'Hukum Ohm',
    make: (r) => {
      const i = int(r, 1, 6),
        R = int(r, 2, 12)
      const m = int(r, 0, 2)
      return m === 0
        ? num(r, `Tegangan ${i * R} V, hambatan ${R} Ω. Kuat arusnya …`, i, 1, 1, (n) => `${id(n)} A`)
        : m === 1
          ? num(r, `Kuat arus ${i} A, hambatan ${R} Ω. Tegangannya …`, i * R, 1, 1, (n) => `${id(n)} V`)
          : num(r, `Tegangan ${i * R} V, kuat arus ${i} A. Hambatannya …`, R, 1, 1, (n) => `${id(n)} Ω`)
    },
  },
  'length-informal': {
    name: 'Mengukur dengan satuan tidak baku',
    make: (r) => {
      const thing = pick(r, ['pensil', 'pita', 'lidi'] as const),
        unit = pick(r, ['klip', 'kubus'] as const),
        m = int(r, 0, 3)
      if (m === 0) {
        const n = int(r, 2, 8)
        return { ...num(r, `Berapa ${unit} panjang ${thing} ini?`, n, 1, 1, (x) => `${x} ${unit}`), figure: { kind: 'span', thing, unit, n } }
      }
      if (m === 1) {
        const n = pick(r, [4, 6, 8])
        const f = (x: number) => `${x} ${unit}`
        return {
          q: `Kira-kira berapa ${unit} panjang ${thing} ini?`,
          a: f(n),
          wrong: pick(r, [
            [n / 2, n * 2, n * 3],
            [n * 2, n * 3, n * 4],
          ]).map(f),
          figure: { kind: 'span', thing, unit, n, shown: 1 },
        }
      }
      if (m === 2) {
        const lengths = mix(r, [int(r, 2, 4), int(r, 5, 6), int(r, 7, 9)]),
          long = r() < 0.5
        const at = lengths.indexOf(long ? Math.max(...lengths) : Math.min(...lengths))
        const names = ['Pita A', 'Pita B', 'Pita C']
        return {
          q: `Pita mana yang paling ${long ? 'panjang' : 'pendek'}?`,
          a: names[at]!,
          wrong: names.filter((_, i) => i !== at),
          figure: { kind: 'ribbons', lengths },
        }
      }
      const [x, y] = pick(r, [
          ['meja', 'bangku'],
          ['papan', 'rak'],
          ['tikar', 'karpet'],
        ] as const),
        a = int(r, 3, 12),
        b = pick(r, [a - 2, a - 1, a + 1, a + 2]),
        long = r() < 0.5
      const s = a > b === long ? x : y
      return {
        q: `Panjang ${x} ${a} jengkal. Panjang ${y} ${b} jengkal. Yang lebih ${long ? 'panjang' : 'pendek'} …`,
        a: s,
        wrong: [s === x ? y : x, 'sama panjang'],
      }
    },
  },
  'count-50': {
    name: 'Membilang sampai 50',
    make: (r) => {
      const n = int(r, 11, 50),
        t = Math.floor(n / 10),
        o = n % 10,
        m = int(r, 0, 5)
      const wrong = uniq(
        id(n),
        mix(
          r,
          [o * 10 + t, n + 10, n - 10, n + 1, n - 1, t + o].filter((x) => x > 0 && x <= 60),
        ).map((x) => id(x)),
      )
      if (m === 0) return { q: 'Berapa banyak kubusnya?', a: id(n), wrong, figure: { kind: 'tens', tens: t, ones: o } }
      if (m === 1) return { q: `${t} puluhan dan ${o} satuan adalah …`, a: id(n), wrong }
      if (m === 2) {
        const k = int(r, 1, o ? t : t - 1)
        return num(r, `${n} = ${k * 10} + …`, n - k * 10)
      }
      if (m === 3) {
        const level = pick(r, [10, 25, 50])
        return {
          q: 'Kira-kira ada berapa kelereng?',
          a: `sekitar ${level}`,
          wrong: [10, 25, 50].filter((x) => x !== level).map((x) => `sekitar ${x}`),
          figure: { kind: 'marbles', n: level - int(r, 0, 2), seed: int(r, 1, 999) },
        }
      }
      if (m === 4) {
        const xs = [...new Set([n, o * 10 + t, n + 1, n - 10, int(r, 1, 50)])].filter((x) => x > 0 && x <= 50).slice(0, 4),
          big = r() < 0.5
        const a = big ? Math.max(...xs) : Math.min(...xs)
        return { q: `Bilangan yang paling ${big ? 'besar' : 'kecil'} adalah …`, a: id(a), wrong: xs.filter((x) => x !== a).map((x) => id(x)) }
      }
      return r() < 0.5 ? num(r, `Bilangan setelah ${n - 1} adalah …`, n, 1, 1) : num(r, `Bilangan sebelum ${n} adalah …`, n - 1, 1, 1)
    },
  },
  'length-weight': {
    name: 'Panjang dan berat',
    make: (r) => {
      const m = int(r, 0, 3)
      if (m === 0) {
        const from = r() < 0.5 ? 0 : int(r, 1, 3),
          to = from + int(r, 3, 9),
          a = `${to - from} cm`
        return {
          q: 'Berapa panjang pensil ini?',
          a,
          wrong: uniq(a, [...(from ? [`${to} cm`] : []), ...mix(r, [to - from + 1, to - from - 1, to - from + 2]).map((x) => `${x} cm`)]),
          figure: { kind: 'ruler', from, to },
        }
      }
      if (m === 1) {
        const g = int(r, 2, 19) * 50
        return { ...num(r, 'Berapa berat pada timbangan ini?', g, 50, 50, (x) => `${id(x)} g`), figure: { kind: 'scale', grams: g } }
      }
      const [big, small, k] = r() < 0.5 ? (['m', 'cm', 100] as const) : (['kg', 'g', 1000] as const)
      const a = int(r, 1, 9),
        rest = k === 100 ? int(r, 1, 99) : int(r, 1, 19) * 50
      if (m === 2)
        return r() < 0.5
          ? { q: `${a} ${big} = … ${small}`, a: `${id(a * k)} ${small}`, wrong: [a * k * 10, (a * k) / 10, a + k].map((x) => `${id(x)} ${small}`) }
          : { q: `${id(a * k)} ${small} = … ${big}`, a: `${a} ${big}`, wrong: [`${a * 10} ${big}`, `${a * 100} ${big}`, `${a + 1} ${big}`] }
      const v = a * k + rest
      return {
        q: `${a} ${big} ${id(rest)} ${small} = … ${small}`,
        a: `${id(v)} ${small}`,
        wrong: uniq(
          `${id(v)} ${small}`,
          [a * k * 10 + rest, a + rest, a * (k / 10) + rest, v + k].map((x) => `${id(x)} ${small}`),
        ),
      }
    },
  },
  'number-million': {
    name: 'Bilangan sampai 1.000.000',
    make: (r) => {
      const m = int(r, 0, 4),
        n = int(r, 10, 999) * 1000 + int(r, 0, 999),
        digits = [...String(n)].map(Number).reverse()
      if (m === 0) {
        const p = int(r, 2, digits.length - 1),
          a = digits[p]!
        return {
          q: `Angka yang menempati ${PLACES[p]} pada ${id(n)} adalah …`,
          a: id(a),
          wrong: uniq(
            id(a),
            [...mix(r, digits), 0, 1, 2, 3].map((x) => id(x)),
          ),
        }
      }
      if (m === 1) {
        const ps = digits.map((_, p) => p).filter((p) => p > 0 && digits[p]! > 0 && digits.filter((d) => d === digits[p]).length === 1)
        if (ps.length) {
          const p = pick(r, ps),
            d = digits[p]!
          const a = d * 10 ** p
          return {
            q: `Nilai angka ${d} pada ${id(n)} adalah …`,
            a: id(a),
            wrong: uniq(
              id(a),
              [d * 10 ** (p - 1), d * 10 ** (p + 1), d].filter((x) => x <= 1e6).map((x) => id(x)),
            ),
          }
        }
      }
      const head = int(r, 10, 999),
        tail = pick(r, [int(r, 1, 9), int(r, 1, 9) * 10, int(r, 1, 9) * 100, int(r, 1, 9) * 100 + int(r, 1, 9)]),
        v = head * 1000 + tail
      const slips = [head * 1000 + (tail < 100 ? tail * 10 : Math.floor(tail / 10)), head * 100 + tail, head * 10000 + tail, v + 1000, v + 10].filter(
        (x) => x < 1e6,
      )
      if (m === 2)
        return {
          q: `Lambang bilangan ${terbilang(v)} adalah …`,
          a: id(v),
          wrong: uniq(
            id(v),
            slips.map((x) => id(x)),
          ),
        }
      if (m === 3) {
        const parts = [...String(v)].map((d, i, all) => Number(d) * 10 ** (all.length - 1 - i)).filter(Boolean)
        return {
          q: `${parts.map((x) => id(x)).join(' + ')} = …`,
          a: id(v),
          wrong: uniq(
            id(v),
            slips.map((x) => id(x)),
          ),
        }
      }
      const near4 = mix(r, [...new Set([n, n + pick(r, [10, 100, 1000]), Math.floor(n / 10), Math.min(999999, n + 10000), Math.max(10000, n - 9000)])]).slice(
          0,
          4,
        ),
        big = r() < 0.5,
        a = big ? Math.max(...near4) : Math.min(...near4)
      return { q: `Bilangan yang paling ${big ? 'besar' : 'kecil'} adalah …`, a: id(a), wrong: near4.filter((x) => x !== a).map((x) => id(x)) }
    },
  },
}
export const seeded =
  (seed: number): Rng =>
  () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
