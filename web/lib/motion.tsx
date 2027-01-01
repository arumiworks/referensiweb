import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

/** One switch for all movement. Engines that use timers read `still` as well. */
const Ctx = createContext({ still: false, toggle: () => {} })
export const useMotion = () => useContext(Ctx)

export function MotionProvider({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(() => {
    try {
      return localStorage.getItem('motion') === 'off'
    } catch {
      return false
    }
  })
  const [system, setSystem] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setSystem(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.motion = paused ? 'off' : 'on'
    try {
      localStorage.setItem('motion', paused ? 'off' : 'on')
    } catch {
      /* private mode */
    }
  }, [paused])
  const value = useMemo(() => ({ still: paused || system, toggle: () => setPaused((p) => !p) }), [paused, system])
  return (
    <Ctx value={value}>
      <MotionConfig reducedMotion={value.still ? 'always' : 'never'} transition={{ duration: 0.24, ease: [0, 0, 0.38, 0.9] }}>
        {children}
      </MotionConfig>
    </Ctx>
  )
}
