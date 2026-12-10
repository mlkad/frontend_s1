import { useCallback, useState } from 'react'
import { useAppDispatch, type RequestStatus } from '@/shared/lib/store'
import { loginByEmail, type LoginCredentials } from './login'

export function useLogin() {
  const dispatch = useAppDispatch()
  const [status, setStatus] = useState<RequestStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  const submit = useCallback(
    async (credentials: LoginCredentials) => {
      setStatus('loading')
      setError(null)
      const result = await dispatch(loginByEmail(credentials))
      if (loginByEmail.rejected.match(result)) {
        setStatus('failed')
        setError(result.payload ?? 'Sign-in failed')
      } else {
        setStatus('succeeded')
      }
    },
    [dispatch],
  )

  return { status, error, submit }
}
