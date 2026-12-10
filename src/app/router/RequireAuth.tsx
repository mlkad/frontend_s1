import type { ReactNode } from 'react'
import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppDispatch } from '@/shared/lib/store'
import { ErrorState, Spinner } from '@/shared/ui'
import { restoreSession, selectIsAuthenticated, selectRestoreError, selectSessionInitialized } from '@/entities/session'

export function RequireAuth({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch()
  const initialized = useSelector(selectSessionInitialized)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const restoreError = useSelector(selectRestoreError)
  const location = useLocation()

  if (restoreError) {
    return (
      <div className="centered">
        <ErrorState title="Can't reach the server" message={restoreError} onRetry={() => void dispatch(restoreSession())} />
      </div>
    )
  }
  if (!initialized) return <Spinner label="Restoring your session" />
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}
