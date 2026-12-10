import type { ReactNode } from 'react'
import type { RequestStatus } from '@/shared/lib/store'
import { Button } from './Button'

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="state state--loading" role="status">
      <span className="spinner" aria-hidden />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state state--error" role="alert">
      <strong>Something went wrong</strong>
      <span>{message}</span>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="state state--empty">
      <strong>{title}</strong>
      {hint && <span>{hint}</span>}
      {action}
    </div>
  )
}

interface AsyncViewProps {
  status: RequestStatus
  error: string | null
  onRetry?: () => void
  hasData?: boolean
  loadingLabel?: string
  children: ReactNode
}

export function AsyncView({ status, error, onRetry, hasData = false, loadingLabel, children }: AsyncViewProps) {
  if (status === 'failed' && !hasData) return <ErrorState message={error ?? 'Unknown error'} onRetry={onRetry} />
  if ((status === 'idle' || status === 'loading') && !hasData) return <Spinner label={loadingLabel} />
  return (
    <>
      {status === 'failed' && error && <ErrorState message={error} onRetry={onRetry} />}
      {children}
    </>
  )
}
