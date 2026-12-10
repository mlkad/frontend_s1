import type { CSSProperties, ReactNode } from 'react'
import type { RequestStatus } from '@/shared/lib/store'
import { Button } from './Button'

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="state" role="status">
      <span className="spinner" aria-hidden />
      <span>{label}</span>
    </div>
  )
}

export function Skeleton({ height = 16, width = '100%', style }: { height?: number; width?: number | string; style?: CSSProperties }) {
  return <span className="skeleton" style={{ display: 'block', height, width, ...style }} aria-hidden />
}

export function ErrorState({ title = "Couldn't load this", message, onRetry }: { title?: string; message: string; onRetry?: () => void }) {
  return (
    <div className="state state--error" role="alert">
      <span className="state__title">{title}</span>
      <span>{message}</span>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function EmptyState({ icon, title, hint, action }: { icon?: ReactNode; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="state">
      {icon}
      <span className="state__title">{title}</span>
      {hint && <span>{hint}</span>}
      {action}
    </div>
  )
}

interface AsyncViewProps {
  status: RequestStatus
  error: string | null
  hasData: boolean
  onRetry?: () => void
  skeleton?: ReactNode
  children: ReactNode
}

export function AsyncView({ status, error, hasData, onRetry, skeleton, children }: AsyncViewProps) {
  if (!hasData && status === 'failed') return <ErrorState message={error ?? 'Unknown error'} onRetry={onRetry} />
  if (!hasData) return <>{skeleton ?? <Spinner />}</>
  return (
    <>
      {status === 'failed' && error && <ErrorState title="Showing saved data" message={error} onRetry={onRetry} />}
      {children}
    </>
  )
}
