import { Link, useParams, useSearchParams } from 'react-router'
import type { Mode } from '../../shared/modes.ts'
import { MODES } from '../../shared/modes.ts'
import { canPlay, ownIfp } from '../../shared/teacher-questions.ts'
import { PageMessage } from '../components/blocks/page-message.tsx'
import { Button } from '../components/ui/button.tsx'
import { useTitle } from '../lib/api.ts'
import { PlayShell } from '../play/shell.tsx'
import { loadOwn } from '../play/teacher-store.ts'

const PLAY: Mode[] = ['quiz', 'tug']

export default function OwnPlay() {
  const { mode = '' } = useParams(),
    [params] = useSearchParams()
  const questions = loadOwn()
  const ready = PLAY.includes(mode as Mode) && canPlay(questions)
  useTitle(ready ? `Soal sendiri, ${MODES[mode as Mode].name}` : 'Soal sendiri')
  if (!PLAY.includes(mode as Mode))
    return (
      <PageMessage
        title="Permainan ini tidak ada"
        body="Soal sendiri dimainkan di Kuis kilat atau Tarik tambang."
        action={
          <Button asChild>
            <Link to="/soal-sendiri">Kembali ke soal</Link>
          </Button>
        }
      />
    )
  if (!canPlay(questions))
    return (
      <PageMessage
        title="Soal belum cukup"
        body="Tulis paling sedikit dua soal di papan, lalu mainkan."
        action={
          <Button asChild>
            <Link to="/soal-sendiri">Tulis soal</Link>
          </Button>
        }
      />
    )
  return (
    <PlayShell
      key={mode}
      ifp={ownIfp(questions)}
      mode={mode as Mode}
      embedded={params.get('sematan') === '1'}
      autoStart={params.get('mulai') === '1'}
      backTo="/soal-sendiri"
    />
  )
}
