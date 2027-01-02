import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Icon } from '../../components/icon.tsx'
import { cn } from '../../lib/cn.ts'
import { useAfter } from '../hooks.ts'
import { Press } from '../press.tsx'
import type { PlayProps } from '../types.ts'
import { Act, Bench } from '../ui.tsx'

/** S start, F finish, # wall, o parcel. The robot starts facing right. */
export const LEVELS = [
  ['S..F.', '#####'],
  ['S..#', '##.#', '##.F'],
  ['S.#F', '#.#.', '#...'],
  ['S.o.#', '###.#', 'F...#'],
  ['S....', '.###.', 'o#F..', '.#.#.', '...#.'],
  ['S#...', '.#.#.', '.o.#F', '##o##'],
  ['S.o.o.', '#####.', 'F....o'],
  ['S.#...', '..#.#.', '#o..#o', '####F.'],
]
type Cmd = 'F' | 'L' | 'R' | 'x2'
const DIR = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const
/** `x2` runs the command before it once more. */
export const expand = (p: Cmd[]) => p.flatMap((c, i) => (c === 'x2' ? (i > 0 && p[i - 1] !== 'x2' ? [{ c: p[i - 1]!, i }] : []) : [{ c, i }]))
export function find(level: string[], ch: string): { x: number; y: number } {
  for (let y = 0; y < level.length; y++) {
    const x = level[y]!.indexOf(ch)
    if (x >= 0) return { x, y }
  }
  return { x: 0, y: 0 }
}
const NAME: Record<Cmd, string> = { F: 'Maju', L: 'Belok kiri', R: 'Belok kanan', x2: 'Ulangi sekali' }
const sign = (c: Cmd) =>
  c === 'F' ? (
    <Icon name="forward" size="1.4em" />
  ) : c === 'L' ? (
    <Icon name="turnLeft" size="1.4em" />
  ) : c === 'R' ? (
    <Icon name="turnRight" size="1.4em" />
  ) : (
    <b>×2</b>
  )
export default function Robot({ setStatus, finish }: PlayProps) {
  const after = useAfter()
  const [n, setN] = useState(0)
  const level = LEVELS[n]!
  const start = { ...find(level, 'S'), dir: 0, got: [] as string[] }
  const [prog, setProg] = useState<Cmd[]>([])
  const [bot, setBot] = useState(start)
  const [run, setRun] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => setStatus(`Tingkat ${n + 1} dari ${LEVELS.length}`), [n, setStatus])
  const parcels = level.join('').split('o').length - 1
  const go = () => {
    setMsg('')
    let s = start
    setBot(s)
    const steps = expand(prog)
    const step = (k: number) => {
      if (k >= steps.length) {
        setRun(null)
        setMsg('Program selesai, robot belum sampai. Periksa langkah terakhirnya.')
        return
      }
      const { c, i } = steps[k]!
      setRun(i)
      if (c === 'L') s = { ...s, dir: s.dir - 1 }
      else if (c === 'R') s = { ...s, dir: s.dir + 1 }
      else {
        const [dx, dy] = DIR[((s.dir % 4) + 4) % 4]!,
          x = s.x + dx,
          y = s.y + dy,
          t = level[y]?.[x]
        if (!t || t === '#') {
          setRun(null)
          setMsg(`Robot menabrak pada perintah ke-${i + 1}.`)
          return
        }
        s = { ...s, x, y, got: t === 'o' ? [...new Set([...s.got, `${x},${y}`])] : s.got }
        if (t === 'F' && s.got.length === parcels) {
          setBot(s)
          setRun(null)
          setMsg('Sampai tujuan.')
          return after(() => {
            if (n + 1 === LEVELS.length) finish({ summary: `Robot menyelesaikan ${LEVELS.length} tingkat.` })
            else {
              setN(n + 1)
              setProg([])
              setMsg('')
              setBot({ ...find(LEVELS[n + 1]!, 'S'), dir: 0, got: [] })
            }
          }, 1300)
        }
        if (t === 'F') {
          setBot(s)
          setRun(null)
          setMsg('Robot sampai, tetapi masih ada paket yang tertinggal.')
          return
        }
      }
      setBot(s)
      after(() => step(k + 1), 480)
    }
    after(() => step(0), 300)
  }
  const w = level[0]!.length
  return (
    <Bench
      board={
        <svg viewBox={`-0.2 -0.2 ${w + 0.4} ${level.length + 0.4}`} className="size-full" role="img" aria-label="Peta robot">
          {level.flatMap((r, y) =>
            [...r].map((c, x) => (
              <g key={`${x},${y}`}>
                <rect
                  x={x + 0.03}
                  y={y + 0.03}
                  width="0.94"
                  height="0.94"
                  rx="0.06"
                  fill={c === '#' ? '#161616' : '#f4f4f4'}
                  stroke="#e0e0e0"
                  strokeWidth="0.02"
                />
                {c === 'F' && <path d={`M${x + 0.35} ${y + 0.85}V${y + 0.15}l0.4 0.17-0.4 0.17`} fill="#198038" stroke="#198038" strokeWidth="0.06" />}
                {c === 'o' && !bot.got.includes(`${x},${y}`) && (
                  <g>
                    <rect x={x + 0.3} y={y + 0.32} width="0.4" height="0.36" rx="0.03" fill="#b08850" />
                    <path d={`M${x + 0.5} ${y + 0.32}v0.36`} stroke="#fff" strokeWidth="0.05" />
                  </g>
                )}
              </g>
            )),
          )}
          <motion.g initial={false} animate={{ x: bot.x + 0.5, y: bot.y + 0.5 }}>
            <motion.g initial={false} animate={{ rotate: bot.dir * 90 }}>
              <rect x="-0.3" y="-0.27" width="0.6" height="0.54" rx="0.1" fill="#0f62fe" />
              <path d="M0.12-0.14 0.36 0 0.12 0.14z" fill="#fff" />
              <circle cx="-0.1" cy="0" r="0.07" fill="#fff" />
            </motion.g>
          </motion.g>
        </svg>
      }
    >
      <p className="text-[1.15em]">
        Susun perintah supaya robot sampai ke bendera{parcels ? ' dan membawa semua paket' : ''}. Robot melihat ke arah panah putih.
      </p>
      <ol className="flex min-h-[3.4em] flex-wrap content-start gap-[0.35em] border border-line-strong bg-surface p-[0.5em]" aria-label="Program">
        {prog.map((c, i) => (
          <li key={i}>
            <Press
              disabled={run !== null}
              onPress={() => setProg(prog.filter((_, k) => k !== i))}
              aria-label={`Hapus perintah ${i + 1}: ${NAME[c]}`}
              className={cn('grid size-[2.5em] place-items-center', run === i ? 'bg-ink text-on-ink' : 'bg-muted')}
            >
              {sign(c)}
            </Press>
          </li>
        ))}
        {!prog.length && <li className="p-[0.4em] text-muted-foreground">Belum ada perintah</li>}
      </ol>
      <div className="grid grid-cols-2 gap-[0.5em]">
        {(['F', 'x2', 'L', 'R'] as const).map((c) => (
          <Press
            key={c}
            disabled={run !== null || prog.length >= 24}
            onPress={() => {
              setProg([...prog, c])
              setMsg('')
            }}
            className="flex min-h-[3em] items-center justify-center gap-[0.5em] border-2 border-line-strong bg-surface font-medium"
          >
            {sign(c)}
            {NAME[c]}
          </Press>
        ))}
      </div>
      <div className="flex gap-[0.5em]">
        <Act onPress={go} disabled={run !== null || !prog.length}>
          Jalankan
        </Act>
        <Act
          quiet
          onPress={() => {
            setProg([])
            setBot(start)
            setMsg('')
          }}
          disabled={run !== null}
        >
          Kosongkan
        </Act>
      </div>
      <p role="status" className="min-h-[1.5em] font-medium">
        {msg}
      </p>
    </Bench>
  )
}
