import { useEffect, useState } from 'react'
import type { Outcome, Topic } from '../../shared/curriculum.ts'
import type { Ifp } from '../../shared/ifp.ts'
import type { Mode } from '../../shared/modes.ts'
import type { Preview } from '../../shared/preview.ts'
import type { Subject } from '../../shared/subjects.ts'

export interface IfpCard {
  id: string
  title: string
  summary: string
  subject: Subject
  grades: number[]
  modes: Mode[]
  topics: number
  status: string
  preview: Preview
}
export interface IfpFull {
  ifp: Ifp
  modes: Mode[]
  topics: (Topic & { mapId: string; mapName: string })[]
  outcomes: Outcome[]
  related: IfpCard[]
}
export interface CurriculumRow {
  id: string
  code: string
  name: string
  grade: number
  levels: string[]
  topics: number
  linked: number
}
export interface CurriculumPage {
  id: string
  code: string
  name: string
  grade: number
  topics: (Topic & { ifps: { id: string; title: string }[] })[]
  outcomes: Outcome[]
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}
const cache = new Map<string, unknown>()
export async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  if (cache.has(path)) return cache.get(path) as T
  const r = await fetch(`/api/v1${path}`, signal ? { signal } : {})
  const body = (await r.json().catch(() => null)) as { message?: string } | null
  if (!r.ok || !body) throw new ApiError(r.status, body?.message ?? 'Data belum bisa dimuat.')
  cache.set(path, body)
  return body as T
}
export function useApi<T>(path: string | null) {
  const [state, set] = useState<{ path: string | null; data?: T; error?: ApiError }>({ path: null })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!path) return
    const c = new AbortController()
    get<T>(path, c.signal).then(
      (data) => set({ path, data }),
      (e) => {
        if (!c.signal.aborted) set({ path, error: e instanceof ApiError ? e : new ApiError(0, 'Sambungan terputus.') })
      },
    )
    return () => c.abort()
  }, [path, n])
  const fresh = state.path === path
  // Keep the old list on screen while a filter loads.
  return {
    data: state.data,
    error: fresh ? state.error : undefined,
    loading: !fresh,
    retry: () => {
      set({ path: null })
      setN((x) => x + 1)
    },
  }
}
export const useTitle = (t?: string) =>
  useEffect(() => {
    document.title = t ? `${t} | Pusat IFP` : 'Pusat IFP'
  }, [t])
