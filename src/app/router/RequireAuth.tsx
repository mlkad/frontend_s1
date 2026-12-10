import type { ReactNode } from 'react'
import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'
import { Spinner } from '@/shared/ui'
import { selectIsAuthenticated, selectSessionInitialized } from '@/entities/session'

export function RequireAuth({ children }: { children: ReactNode }) {
  const initialized = useSelector(selectSessionInitialized)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const location = useLocation()
  if (!initialized) return <Spinner label="Restoring your session" />
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}
