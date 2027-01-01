import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import { Press } from '../press.tsx'
import type { PlayProps } from '../types.ts'
import { Act, Bench, Slider } from '../ui.tsx'

const INK = [
  ['#161616', 'hitam'],
  ['#da1e28', 'merah'],
  ['#eb6200', 'jingga'],
  ['#d2a106', 'kuning'],
  ['#198038', 'hijau'],
  ['#0f62fe', 'biru'],
  ['#8a3ffc', 'ungu'],
  ['#92400e', 'cokelat'],
  ['#ffffff', 'penghapus'],
] as const
const GUIDE = ['kosong', 'kotak', 'cermin'] as const
type Line = { c: string; w: number; d: string }
export default function Doodle({ setStatus, finish }: PlayProps) {
  const [lines, setLines] = useState<Line[]>([])
  const [c, setC] = useState<string>(INK[0][0])
  const [w, setW] = useState(6)
  const [guide, setGuide] = useState<(typeof GUIDE)[number]>('kosong')
  const live = useRef(new Map<number, number>())
  const next = useRef(0)
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => setStatus(`${lines.length} goresan`), [lines.length, setStatus])
  const at = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    return `${(((e.clientX - r.left) / r.width) * 1600).toFixed(0)} ${(((e.clientY - r.top) / r.height) * 1000).toFixed(0)}`
  }
  // Each finger has its own line, so several pupils can draw together.
  const down = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    live.current.set(e.pointerId, next.current++)
    const p = at(e)
    setLines((l) => [...l, { c, w, d: `M${p}L${p}` }])
  }
  const move = (e: React.PointerEvent) => {
    const k = live.current.get(e.pointerId)
    if (k === undefined) return
    const p = at(e)
    setLines((l) => l.map((x, i) => (i === k ? { ...x, d: `${x.d} ${p}` } : x)))
  }
  const drop = (l: Line[]) => {
    setLines(l)
    next.current = l.length
  }
  const save = () => {
    const s = new XMLSerializer().serializeToString(svg.current!)
    const img = new Image()
    img.onload = () => {
      const k = document.createElement('canvas')
      k.width = 1600
      k.height = 1000
      const x = k.getContext('2d')!
      x.fillStyle = '#fff'
      x.fillRect(0, 0, 1600, 1000)
      x.drawImage(img, 0, 0, 1600, 1000)
      const a = document.createElement('a')
      a.href = k.toDataURL('image/png')
      a.download = 'gambar-kelas.png'
      a.click()
    }
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`
  }
  const draw = lines.map((l, i) => <path key={i} d={l.d} fill="none" stroke={l.c} strokeWidth={l.w * 2.4} strokeLinecap="round" strokeLinejoin="round" />)
  return (
    <Bench
      board={
        <svg
          ref={svg}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1600 1000"
          preserveAspectRatio="none"
          className="size-full touch-none"
          role="img"
          aria-label="Kanvas gambar"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={(e) => live.current.delete(e.pointerId)}
          onPointerCancel={(e) => live.current.delete(e.pointerId)}
        >
          <rect width="1600" height="1000" fill="#fff" />
          {draw}
          {guide === 'cermin' && <g transform="translate(1600 0) scale(-1 1)">{draw}</g>}
          {guide === 'kotak' && (
            <path
              d={
                Array.from({ length: 15 }, (_, i) => `M${(i + 1) * 100} 0V1000`).join('') +
                Array.from({ length: 9 }, (_, i) => `M0 ${(i + 1) * 100}H1600`).join('')
              }
              stroke="#c6c6c6"
              strokeWidth="2"
              pointerEvents="none"
            />
          )}
          {guide === 'cermin' && <path d="M800 0V1000" stroke="#8d8d8d" strokeWidth="3" strokeDasharray="14 12" pointerEvents="none" />}
        </svg>
      }
    >
      <div role="group" aria-label="Warna" className="grid grid-cols-5 gap-[0.5em]">
        {INK.map(([v, name]) => (
          <Press
            key={v}
            aria-label={name}
            aria-pressed={c === v}
            onPress={() => setC(v)}
            className={cn(
              'grid aspect-square place-items-center rounded-full border-2',
              c === v ? 'border-ink outline-3 outline-offset-2 outline-ink' : 'border-line-strong',
            )}
            style={{ background: v }}
          >
            {name === 'penghapus' && <span className="t-small">Hapus</span>}
          </Press>
        ))}
      </div>
      <Slider label="Tebal garis" value={w} min={2} max={30} step={2} onChange={setW} />
      <div className="flex flex-wrap gap-[0.4em]" role="group" aria-label="Latar">
        {GUIDE.map((g) => (
          <Press
            key={g}
            aria-pressed={guide === g}
            onPress={() => setGuide(g)}
            className={cn('min-h-[2.8em] border px-[0.9em] font-medium', guide === g ? 'border-ink bg-ink text-on-ink' : 'border-line-strong bg-surface')}
          >
            {{ kosong: 'Polos', kotak: 'Berkotak', cermin: 'Cermin' }[g]}
          </Press>
        ))}
      </div>
      <div className="flex flex-wrap gap-[0.5em]">
        <Act quiet disabled={!lines.length} onPress={() => drop(lines.slice(0, -1))}>
          Batalkan satu
        </Act>
        <Act quiet disabled={!lines.length} onPress={() => drop([])}>
          Kosongkan
        </Act>
        <Act quiet disabled={!lines.length} onPress={save}>
          Simpan gambar
        </Act>
      </div>
      <Act disabled={!lines.length} onPress={() => finish({ summary: 'Minta tiap kelompok menceritakan bagian yang mereka gambar.' })}>
        Selesai
      </Act>
    </Bench>
  )
}
