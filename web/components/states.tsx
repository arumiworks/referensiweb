import { Link } from 'react-router'
import { PageMessage } from './blocks/page-message.tsx'
import { Button } from './ui/button.tsx'

export const Loading = () => <p className="grid min-h-dvh place-items-center bg-background text-[1.75rem] text-muted-foreground">Memuat</p>
export function Notice({ title, body, action }: { title: string; body: string; action?: { label: string; to?: string; run?: () => void } }) {
  return (
    <PageMessage
      title={title}
      body={body}
      action={
        action?.to ? (
          <Button asChild>
            <Link to={action.to}>{action.label}</Link>
          </Button>
        ) : action ? (
          <Button onClick={action.run}>{action.label}</Button>
        ) : (
          <Button asChild>
            <Link to="/">Katalog</Link>
          </Button>
        )
      }
    />
  )
}
