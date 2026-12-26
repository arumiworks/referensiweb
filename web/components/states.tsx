import { Link } from 'react-router'
import { Button } from './ui/button.tsx'

export const Loading = () => <div className="wrap grid min-h-[60vh] place-items-center text-secondary" role="status">Memuat</div>
export function Notice({ title, body, action }: { title: string; body: string; action?: { label: string; to?: string; run?: () => void } }) {
  return (
    <div className="wrap grid min-h-[60vh] content-center justify-items-start gap-5 py-16">
      <h1 className="max-w-2xl text-[clamp(1.75rem,3.4vw,2.5rem)]">{title} <span className="text-secondary">{body}</span></h1>
      {action && (action.to ? <Button asChild><Link to={action.to}>{action.label}</Link></Button> : <Button onClick={action.run}>{action.label}</Button>)}
    </div>
  )
}
