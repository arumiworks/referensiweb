import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'
import { cn } from '../../lib/cn.ts'

const box = 'h-12 w-full rounded-sm border border-line-strong bg-surface px-3.5 text-base text-primary'
export function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId()
  return <div className="flex min-w-0 flex-col gap-1.5"><label htmlFor={id} className="text-sm font-medium">{label}</label>{children(id)}</div>
}
export const Input = ({ className, ...p }: ComponentProps<'input'>) => <input data-slot="input" className={cn(box, 'placeholder:text-tertiary', className)} {...p} />
export const Select = ({ className, ...p }: ComponentProps<'select'>) => <select data-slot="select" className={cn(box, 'pr-8', className)} {...p} />
