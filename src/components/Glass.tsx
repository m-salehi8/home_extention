import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from 'cn'

export function Glass({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLElement> & {
  children: ReactNode
}) {
  return (
    <section className={cn('glass p-4 text-white', className)} {...props}>
      {children}
    </section>
  )
}

export function WidgetTitle({
  eyebrow,
  title,
  action,
  titleId,
}: {
  eyebrow?: string
  title: string
  action?: ReactNode
  titleId?: string
}) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3">
      <div>
        {eyebrow ? <p className="widget-eyebrow">{eyebrow}</p> : null}
        <h2 className="widget-title" id={titleId}>
          {title}
        </h2>
      </div>
      {action}
    </div>
  )
}
