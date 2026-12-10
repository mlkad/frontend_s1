import { useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/lib/store'
import { fetchProjects, selectAllProjects, selectProjectsError, selectProjectsStatus } from './projectSlice'

export function useProjects() {
  const dispatch = useAppDispatch()
  const projects = useSelector(selectAllProjects)
  const status = useSelector(selectProjectsStatus)
  const error = useSelector(selectProjectsError)

  useEffect(() => {
    if (status === 'idle') void dispatch(fetchProjects())
  }, [status, dispatch])

  const reload = useCallback(() => void dispatch(fetchProjects()), [dispatch])
  return { projects, status, error, reload }
}
