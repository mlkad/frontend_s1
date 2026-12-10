import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { toErrorMessage } from '@/shared/api'
import { tokenStorage } from '@/shared/lib/storage'
import { createAppAsyncThunk, sessionCleared } from '@/shared/lib/store'
import { sessionApi } from '../api/sessionApi'
import type { User } from './types'

export interface SessionState {
  user: User | null
  initialized: boolean
}

const initialState: SessionState = { user: null, initialized: false }

export const restoreSession = createAppAsyncThunk('session/restore', async (_: void, { extra, rejectWithValue }) => {
  if (!tokenStorage.get()) return null
  try {
    return await sessionApi.me(extra.http)
  } catch (error) {
    tokenStorage.clear()
    return rejectWithValue(toErrorMessage(error))
  }
})

export const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    userReceived(state, action: PayloadAction<User>) {
      state.user = action.payload
      state.initialized = true
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload
        state.initialized = true
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null
        state.initialized = true
      })
      .addCase(sessionCleared, () => ({ user: null, initialized: true }))
  },
  selectors: {
    selectUser: (state) => state.user,
    selectIsAuthenticated: (state) => state.user !== null,
    selectSessionInitialized: (state) => state.initialized,
  },
})

export const { userReceived } = sessionSlice.actions
export const { selectUser, selectIsAuthenticated, selectSessionInitialized } = sessionSlice.selectors
