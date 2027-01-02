import { useCallback, useEffect, useRef, useState } from 'react'
import type { Ifp } from '../../shared/ifp.ts'
import type { Question } from '../../shared/questions.ts'
import { questionMaker } from '../../shared/questions.ts'

/** A stable stream of questions for one game. */
export function useMaker(ifp: Ifp) {
  const ref = useRef<(() => Question) | null>(null)
  ref.current ??= questionMaker(ifp)
  return ref.current
}
/** Collects what the class missed, for the result screen. */
export function useMissed() {
  const ref = useRef<Map<string, string>>(new Map())
  return {
    add: useCallback((q: Question) => {
      ref.current.set(q.figure ? `Gambar: ${q.answer}` : q.q, q.answer)
    }, []),
    list: () => [...ref.current].slice(0, 5).map(([q, a]) => ({ q, a })),
  }
}
export function useAfter() {
  const ts = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => ts.current.forEach(clearTimeout), [])
  return useCallback((fn: () => void, ms: number) => {
    ts.current.push(setTimeout(fn, ms))
  }, [])
}
/** Calls back every animation frame with the seconds passed, while `on` is true. */
export function useFrame(cb: (dt: number) => void, on: boolean) {
  const f = useRef(cb)
  f.current = cb
  useEffect(() => {
    if (!on) return
    let id = 0,
      last = performance.now()
    const tick = (t: number) => {
      f.current(Math.min(0.05, (t - last) / 1000))
      last = t
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [on])
}
export function useSize<T extends Element>() {
  const ref = useRef<T>(null)
  const [size, set] = useState({ w: 0, h: 0 })
  useEffect(() => {
    if (!ref.current) return
    const o = new ResizeObserver(([e]) => set({ w: e!.contentRect.width, h: e!.contentRect.height }))
    o.observe(ref.current)
    return () => o.disconnect()
  }, [])
  return [ref, size] as const
}
