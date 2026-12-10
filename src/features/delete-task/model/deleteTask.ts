import { toErrorMessage } from '@/shared/api'
import { createAppAsyncThunk } from '@/shared/lib/store'
import { selectTaskById, taskApi, taskRemoved, taskUpserted, type TaskRootState } from '@/entities/task'

export const deleteTask = createAppAsyncThunk('task/delete', async (id: string, { extra, dispatch, getState, rejectWithValue }) => {
  const snapshot = selectTaskById(getState() as TaskRootState, id)
  if (!snapshot) return rejectWithValue('Task no longer exists')
  dispatch(taskRemoved(id))
  try {
    await taskApi.remove(extra.http, id)
    return snapshot
  } catch (error) {
    dispatch(taskUpserted(snapshot))
    return rejectWithValue(toErrorMessage(error))
  }
})
