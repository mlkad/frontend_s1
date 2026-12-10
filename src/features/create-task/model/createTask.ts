import { toErrorMessage } from '@/shared/api'
import { createAppAsyncThunk } from '@/shared/lib/store'
import { taskApi, taskUpserted, type NewTask } from '@/entities/task'

export const createTask = createAppAsyncThunk('task/create', async (input: NewTask, { extra, dispatch, rejectWithValue }) => {
  try {
    const task = await taskApi.create(extra.http, input)
    dispatch(taskUpserted(task))
    return task
  } catch (error) {
    return rejectWithValue(toErrorMessage(error))
  }
})
