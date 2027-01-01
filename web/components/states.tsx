import { Button, Column, Grid, InlineLoading } from '@carbon/react'
import { Link } from 'react-router'

export const Loading = () => <Grid className="page min-h-[60vh]"><Column sm={4} md={8} lg={16}><InlineLoading description="Memuat" /></Column></Grid>
export function Notice({ title, body, action }: { title: string; body: string; action?: { label: string; to?: string; run?: () => void } }) {
  return (
    <Grid className="page min-h-[60vh] content-start">
      <Column sm={4} md={8} lg={10}>
        <h1 className="type-page mt-6">{title}</h1>
        <p className="type-lead mt-4 text-muted-foreground">{body}</p>
        <div className="mt-8">{action && (action.to ? <Button as={Link} to={action.to}>{action.label}</Button> : <Button onClick={action.run}>{action.label}</Button>)}</div>
      </Column>
    </Grid>
  )
}
