/**
 * Classroom outlines of the 38 provinces.
 *
 * Source: Badan Pusat Statistik, Indonesia administrative boundaries COD-AB,
 * published by OCHA on HDX, valid 1 April 2020.
 * Licence: Creative Commons Attribution 3.0 IGO (CC BY 3.0 IGO).
 * Changes: simplified for a wall map; Papua, Papua Barat and the four
 * provinces formed in 2022 were dissolved from the kabupaten outlines,
 * following UU 14/2022, UU 15/2022, UU 16/2022 and UU 29/2022.
 *
 * Province count and names: Kepmendagri 300.2.2-2138 Tahun 2025 and
 * Wikipedia, Provinces of Indonesia. Remaining kabupaten of Papua:
 * papua.go.id. Remaining kabupaten of Papua Barat: papuabaratprov.go.id.
 */
import raw from './peta-nusantara.json' with { type: 'json' }

export type Province = {
  id: string
  name: string
  d: string
  cx: number
  cy: number
  w: number
  h: number
}

export const PETA_SOURCE = 'Batas wilayah: BPS melalui HDX, CC BY 3.0 IGO. Disederhanakan untuk papan kelas.'
export const PETA = raw as { viewBox: [number, number, number, number]; provinces: Province[] }
export const PROVINCES = PETA.provinces

/** Small provinces get a finger-sized circle, because the outline itself is too small to hit. */
export const hitRadius = (p: Province) => (Math.min(p.w, p.h) < 28 ? 22 : 0)

export const SMALL_PROVINCES = PROVINCES.filter((p) => hitRadius(p) > 0).map((p) => p.name)

const dist = (p: Province, x: number, y: number) => Math.hypot(p.cx - x, p.cy - y)

/**
 * A finger on the map. Small provinces win inside their circle, and the nearest
 * centre wins when two circles overlap, so Banten is not counted as Jakarta.
 */
export function provinceAt(x: number, y: number, inside: (p: Province) => boolean): Province | undefined {
  const near = PROVINCES.filter((p) => hitRadius(p) > 0 && dist(p, x, y) <= hitRadius(p)).sort((a, b) => dist(a, x, y) - dist(b, x, y))
  if (near[0]) return near[0]
  return PROVINCES.filter(inside).sort((a, b) => a.w * a.h - b.w * b.h)[0]
}

/** Eight asks, always with two small provinces so a finger has to find them. */
export function asksOf(r = Math.random): Province[] {
  const small = PROVINCES.filter((p) => hitRadius(p) > 0)
  const rest = PROVINCES.filter((p) => hitRadius(p) === 0)
  const pick = <T>(xs: T[], n: number) => {
    const a = [...xs]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1))
      ;[a[i], a[j]] = [a[j]!, a[i]!]
    }
    return a.slice(0, n)
  }
  return [...pick(small, 2), ...pick(rest, 6)]
}
