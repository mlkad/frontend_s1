import { createEntityAdapter, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { toErrorMessage } from '@/shared/api'
import { createAppAsyncThunk, sessionCleared, type AsyncState } from '@/shared/lib/store'
import { taskApi } from '../api/taskApi'
import { PRIORITY_ORDER } from '../config/statuses'
import type { Task, TaskPriority, TaskStatus } from './types'

const adapter = createEntityAdapter<Task>()

interface TaskExtra {
  byProject: Record<string, AsyncState>
}

export type TaskState = ReturnType<typeof adapter.getInitialState<TaskExtra>>
export interface TaskRootState {
  task: TaskState
}

const initialState: TaskState = adapter.getInitialState<TaskExtra>({ byProject: {} })

export const fetchProjectTasks = createAppAsyncThunk(
  'task/fetchByProject',
  async (projectId: string, { extra, rejectWithValue }) => {
    try {
      return await taskApi.listByProject(extra.http, projectId)
    } catch (error) {
      return rejectWithValue(toErrorMessage(error))
    }
  },
)

export const taskSlice = createSlice({
  name: 'task',
  initialState,
  reducers: {
    taskUpserted(state, action: PayloadAction<Task>) {
      adapter.upsertOne(state, action.payload)
    },
    taskRemoved(state, action: PayloadAction<string>) {
      adapter.removeOne(state, action.payload)
    },
    taskStatusSet(state, action: PayloadAction<{ id: string; status: TaskStatus }>) {
      const task = state.entities[action.payload.id]
      if (!task) return
      task.status = action.payload.status
      task.completedAt = action.payload.status === 'done' ? (task.completedAt ?? new Date().toISOString()) : null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjectTasks.pending, (state, action) => {
        state.byProject[action.meta.arg] = { status: 'loading', error: null }
      })
      .addCase(fetchProjectTasks.fulfilled, (state, action) => {
        const projectId = action.meta.arg
        const stale = Object.values(state.entities)
          .filter((t): t is Task => !!t && t.projectId === projectId)
          .map((t) => t.id)
        adapter.removeMany(state, stale)
        adapter.upsertMany(state, action.payload)
        state.byProject[projectId] = { status: 'succeeded', error: null }
      })
      .addCase(fetchProjectTasks.rejected, (state, action) => {
        state.byProject[action.meta.arg] = { status: 'failed', error: action.payload ?? 'Could not load tasks' }
      })
      .addCase(sessionCleared, () => initialState)
  },
})

export const { taskUpserted, taskRemoved, taskStatusSet } = taskSlice.actions

const adapterSelectors = adapter.getSelectors((root: TaskRootState) => root.task)
export const selectAllTasks = adapterSelectors.selectAll
export const selectTaskById = adapterSelectors.selectById

const idleState: AsyncState = { status: 'idle', error: null }
export const selectProjectTasksState = (root: TaskRootState, projectId: string): AsyncState =>
  root.task.byProject[projectId] ?? idleState

export interface TaskFilter {
  query: string
  priority: TaskPriority | 'all'
}

export const makeSelectBoard = () =>
  createSelector(
    [selectAllTasks, (_: TaskRootState, projectId: string) => projectId, (_: TaskRootState, __: string, filter: TaskFilter) => filter],
    (tasks, projectId, filter) => {
      const query = filter.query.trim().toLowerCase()
      const visible = tasks
        .filter((t) => t.projectId === projectId)
        .filter((t) => filter.priority === 'all' || t.priority === filter.priority)
        .filter((t) => !query || t.title.toLowerCase().includes(query) || t.description.toLowerCase().includes(query))
        .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.createdAt.localeCompare(b.createdAt))
      const columns: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], done: [] }
      for (const task of visible) columns[task.status].push(task)
      return columns
    },
  )
