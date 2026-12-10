import { createEntityAdapter, createSlice } from '@reduxjs/toolkit'
import { toErrorMessage } from '@/shared/api'
import { createAppAsyncThunk, initialAsyncState, sessionCleared, type AsyncState } from '@/shared/lib/store'
import { projectApi } from '../api/projectApi'
import type { Project } from './types'

const adapter = createEntityAdapter<Project>()

type ProjectState = ReturnType<typeof adapter.getInitialState<AsyncState>>

const initialState: ProjectState = adapter.getInitialState<AsyncState>(initialAsyncState)

export const fetchProjects = createAppAsyncThunk('project/fetchAll', async (_: void, { extra, rejectWithValue }) => {
  try {
    return await projectApi.list(extra.http)
  } catch (error) {
    return rejectWithValue(toErrorMessage(error))
  }
})

export const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.status = 'succeeded'
        adapter.setAll(state, action.payload)
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load projects'
      })
      .addCase(sessionCleared, () => initialState)
  },
  selectors: {
    selectProjectsStatus: (state) => state.status,
    selectProjectsError: (state) => state.error,
  },
})

const adapterSelectors = adapter.getSelectors((root: { project: ProjectState }) => root.project)

export const selectAllProjects = adapterSelectors.selectAll
export const selectProjectById = adapterSelectors.selectById
export const { selectProjectsStatus, selectProjectsError } = projectSlice.selectors
