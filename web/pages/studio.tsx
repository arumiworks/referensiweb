import { useParams } from 'react-router'
import { MODELS } from '../../shared/models.ts'
import type { ModelName } from '../../shared/models.ts'
import { Player } from '../play/engines/figures.tsx'
import { Stage } from '../play/models/stage.tsx'

/** For agents: one scene, or the cast, with nothing around it. Take a screenshot to use it as a cover or a reference. */
export default function Studio() {
  const { name = '' } = useParams()
  if (name === 'cast') return <div className="grid h-dvh grid-cols-4 items-center bg-[#fff3d6] p-[6vw]">{[0, 1, 2, 3].map((t) => <Player key={t} team={t} className="max-h-[80vh] w-full" />)}</div>
  return Object.hasOwn(MODELS, name) ? <div className="relative h-dvh"><Stage source={{ name: name as ModelName }} still={false} marks="names" bare /></div> : <p className="p-6">{Object.keys(MODELS).join(', ')}, cast</p>
}
