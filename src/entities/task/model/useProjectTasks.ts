import { useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/lib/store'
import { fetchProjectTasks, selectProjectTasksState, type TaskRootState } from './taskSlice'

export function useProjectTasks(projectId: string) {
  const dispatch = useAppDispatch()
  const state = useSelector((root: TaskRootState) => selectProjectTasksState(root, projectId))

  useEffect(() => {
    if (state.status === 'idle') void dispatch(fetchProjectTasks(projectId))
  }, [projectId, state.status, dispatch])

  const reload = useCallback(() => void dispatch(fetchProjectTasks(projectId)), [dispatch, projectId])
  return { ...state, reload }
}
