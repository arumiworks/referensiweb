import { useEffect, useRef, useState } from 'react'
import { useMotion } from '../../lib/motion.tsx'
import type { PlayProps } from '../types.ts'
import { Act } from '../ui.tsx'

/** A short silent clip, then one thing to talk about. */
export default function Clip({ ifp, setStatus, finish }: PlayProps) {
  const clips = (ifp.media ?? []).filter((m) => m.slot === 'clip'),
    { still } = useMotion()
  const [n, setN] = useState(0),
    [talk, setTalk] = useState(false),
    video = useRef<HTMLVideoElement>(null),
    c = clips[n]!
  useEffect(() => setStatus(`Video ${n + 1} dari ${clips.length}`), [n, clips.length, setStatus])
  const replay = () => {
    setTalk(false)
    const v = video.current
    if (v) {
      v.currentTime = 0
      void v.play().catch(() => {})
    }
  }
  return (
    <div className="flex h-full min-h-0 flex-col p-[0.8em]">
      <div className="relative min-h-0 flex-1 rounded-[1.2em] border-[0.7em] border-[#c49a62] bg-[#2b1d1a] shadow-[inset_0_0_0_0.18em_#e7c48a,0_0.25em_0_#8a5a2b]">
        <video
          key={c.id}
          ref={video}
          src={c.url}
          poster={c.poster}
          muted
          playsInline
          autoPlay={!still}
          controls={still}
          onEnded={() => setTalk(true)}
          aria-label={c.alt}
          className="absolute inset-0 size-full rounded-[0.5em] object-contain"
        />
      </div>
      <div className="flex min-h-[6em] flex-wrap items-center gap-[1em] p-[1em]">
        <p role="status" className="min-w-[14em] flex-1 text-[1.4em]">
          {talk || still ? (c.ask ?? 'Ceritakan apa yang kamu lihat.') : c.alt}
        </p>
        <Act quiet onPress={replay}>
          Putar lagi
        </Act>
        <Act
          onPress={() => {
            if (n + 1 < clips.length) {
              setN(n + 1)
              setTalk(false)
            } else finish({ summary: 'Semua video sudah dibahas.', review: clips.map((x) => ({ q: x.ask ?? x.alt, a: 'Bahas bersama' })) })
          }}
        >
          {n + 1 < clips.length ? 'Video berikutnya' : 'Selesai membahas'}
        </Act>
      </div>
    </div>
  )
}
