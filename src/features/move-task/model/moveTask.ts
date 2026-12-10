import { toErrorMessage } from '@/shared/api'
import { createAppAsyncThunk } from '@/shared/lib/store'
import { selectTaskById, taskApi, taskStatusSet, taskUpserted, type TaskRootState, type TaskStatus } from '@/entities/task'

export interface MoveTaskArgs {
  id: string
  status: TaskStatus
}

export const moveTask = createAppAsyncThunk(
  'task/move',
  async ({ id, status }: MoveTaskArgs, { extra, dispatch, getState, rejectWithValue }) => {
    const previous = selectTaskById(getState() as TaskRootState, id)
    if (!previous) return rejectWithValue('Task no longer exists')
    dispatch(taskStatusSet({ id, status }))
    try {
      const task = await taskApi.update(extra.http, id, { status })
      dispatch(taskUpserted(task))
      return { task, previousStatus: previous.status }
    } catch (error) {
      dispatch(taskUpserted(previous))
      return rejectWithValue(toErrorMessage(error))
    }
  },
  {
    condition: ({ id, status }, { getState }) => selectTaskById(getState() as TaskRootState, id)?.status !== status,
  },
)
