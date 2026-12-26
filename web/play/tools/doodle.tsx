import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.ts'
import type { PlayProps } from '../types.ts'
import { Act, Bench, Slider } from '../ui.tsx'

const INK = [['#0a0a0a', 'hitam'], ['#b42318', 'merah'], ['#ea580c', 'jingga'], ['#eab308', 'kuning'], ['#15803d', 'hijau'], ['#1d4ed8', 'biru'], ['#7e22ce', 'ungu'], ['#92400e', 'cokelat'], ['#ffffff', 'penghapus']] as const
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
  const at = (e: React.PointerEvent) => { const r = svg.current!.getBoundingClientRect(); return `${(((e.clientX - r.left) / r.width) * 1600).toFixed(0)} ${(((e.clientY - r.top) / r.height) * 1000).toFixed(0)}` }
  // Each finger has its own line, so several pupils can draw together.
  const down = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); live.current.set(e.pointerId, next.current++); const p = at(e); setLines((l) => [...l, { c, w, d: `M${p}L${p}` }]) }
  const move = (e: React.PointerEvent) => { const k = live.current.get(e.pointerId); if (k === undefined) return; const p = at(e); setLines((l) => l.map((x, i) => (i === k ? { ...x, d: `${x.d} ${p}` } : x))) }
  const drop = (l: Line[]) => { setLines(l); next.current = l.length }
  const save = () => { const s = new XMLSerializer().serializeToString(svg.current!); const img = new Image(); img.onload = () => { const k = document.createElement('canvas'); k.width = 1600; k.height = 1000; const x = k.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, 1600, 1000); x.drawImage(img, 0, 0, 1600, 1000); const a = document.createElement('a'); a.href = k.toDataURL('image/png'); a.download = 'gambar-kelas.png'; a.click() }; img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}` }
  const draw = lines.map((l, i) => <path key={i} d={l.d} fill="none" stroke={l.c} strokeWidth={l.w * 2.4} strokeLinecap="round" strokeLinejoin="round" />)
  return (
    <Bench board={
      <svg ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="none" className="size-full touch-none" role="img" aria-label="Kanvas gambar" onPointerDown={down} onPointerMove={move} onPointerUp={(e) => live.current.delete(e.pointerId)} onPointerCancel={(e) => live.current.delete(e.pointerId)}>
        <rect width="1600" height="1000" fill="#fff" />{draw}{guide === 'cermin' && <g transform="translate(1600 0) scale(-1 1)">{draw}</g>}
        {guide === 'kotak' && <path d={Array.from({ length: 15 }, (_, i) => `M${(i + 1) * 100} 0V1000`).join('') + Array.from({ length: 9 }, (_, i) => `M0 ${(i + 1) * 100}H1600`).join('')} stroke="#d4d4d4" strokeWidth="2" pointerEvents="none" />}
        {guide === 'cermin' && <path d="M800 0V1000" stroke="#8a8a8a" strokeWidth="3" strokeDasharray="14 12" pointerEvents="none" />}
      </svg>}>
      <div role="group" aria-label="Warna" className="grid grid-cols-5 gap-[0.5em]">{INK.map(([v, name]) => <button key={v} type="button" aria-label={name} aria-pressed={c === v} onClick={() => setC(v)} className={cn('grid aspect-square place-items-center rounded-full border-2', c === v ? 'border-primary outline-3 outline-offset-2 outline-primary' : 'border-line-strong')} style={{ background: v }}>{name === 'penghapus' && <span className="t-small">Hapus</span>}</button>)}</div>
      <Slider label="Tebal garis" value={w} min={2} max={30} step={2} onChange={setW} />
      <div className="flex flex-wrap gap-[0.4em]" role="group" aria-label="Latar">{GUIDE.map((g) => <button key={g} type="button" aria-pressed={guide === g} onClick={() => setGuide(g)} className={cn('min-h-[2.8em] rounded-sm border px-[0.9em] font-medium', guide === g ? 'border-primary bg-primary text-on-primary' : 'border-line-strong bg-surface')}>{{ kosong: 'Polos', kotak: 'Berkotak', cermin: 'Cermin' }[g]}</button>)}</div>
      <div className="flex flex-wrap gap-[0.5em]"><Act quiet disabled={!lines.length} onClick={() => drop(lines.slice(0, -1))}>Batalkan satu</Act><Act quiet disabled={!lines.length} onClick={() => drop([])}>Kosongkan</Act><Act quiet disabled={!lines.length} onClick={save}>Simpan gambar</Act></div>
      <Act disabled={!lines.length} onClick={() => finish({ summary: 'Minta tiap kelompok menceritakan bagian yang mereka gambar.' })}>Selesai</Act>
    </Bench>
  )
}
