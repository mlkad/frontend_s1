import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/shared/lib/format'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: ReactNode
  actions?: ReactNode
}

export function Card({ title, actions, className, children, ...rest }: CardProps) {
  return (
    <section className={cn('card', className)} {...rest}>
      {(title || actions) && (
        <header className="card__header">
          {title && <h3 className="card__title">{title}</h3>}
          {actions}
        </header>
      )}
      {children}
    </section>
  )
}
