import type { ReactNode } from 'react'
import { cn } from 'cn'

export function Glass({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <section className={cn('glass p-4 text-white', className)}>
      {children}
    </section>
  )
}

export function WidgetTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string
  title: string
  action?: ReactNode
}) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3">
      <div>
        {eyebrow ? <p className="widget-eyebrow">{eyebrow}</p> : null}
        <h2 className="widget-title">{title}</h2>
      </div>
      {action}
    </div>
  )
}
