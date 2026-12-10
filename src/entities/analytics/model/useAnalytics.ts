import { useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/lib/store'
import { fetchAnalytics, selectAnalytics } from './analyticsSlice'

export function useAnalytics() {
  const dispatch = useAppDispatch()
  const state = useSelector(selectAnalytics)

  useEffect(() => {
    if (state.status === 'idle' || (state.stale && state.status !== 'loading')) void dispatch(fetchAnalytics())
  }, [state.status, state.stale, dispatch])

  const reload = useCallback(() => void dispatch(fetchAnalytics()), [dispatch])
  return { ...state, reload }
}
