import { useParams, useSearchParams } from 'react-router'
import type { Mode } from '../../shared/modes.ts'
import { MODES } from '../../shared/modes.ts'
import { Loading, Notice } from '../components/states.tsx'
import type { IfpFull } from '../lib/api.ts'
import { useApi, useTitle } from '../lib/api.ts'
import { PlayShell } from '../play/shell.tsx'

export default function Play() {
  const { id = '', mode = '' } = useParams(),
    [params] = useSearchParams()
  const { data, error, retry } = useApi<IfpFull>(`/ifp/${id}`)
  useTitle(data && Object.hasOwn(MODES, mode) ? `${data.ifp.title}, ${MODES[mode as Mode].name}` : undefined)
  if (error && error.status !== 404) return <Notice title="Permainan belum bisa dimuat" body={error.message} action={{ label: 'Coba lagi', run: retry }} />
  if (error || (data && !data.modes.includes(mode as Mode)))
    return <Notice title="Permainan ini tidak ada" body="Pilih permainan lain dari katalog." action={{ label: 'Buka katalog', to: '/' }} />
  if (!data || data.ifp.id !== id) return <Loading />
  const goal = data.topics[0]?.goals[0]
  return (
    <PlayShell
      key={`${id}/${mode}`}
      ifp={data.ifp}
      mode={mode as Mode}
      {...(goal ? { goal } : {})}
      embedded={params.get('sematan') === '1'}
      autoStart={params.get('mulai') === '1'}
    />
  )
}
