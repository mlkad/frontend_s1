import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { HttpError, toErrorMessage } from '@/shared/api'
import { tokenStorage } from '@/shared/lib/storage'
import { createAppAsyncThunk, sessionCleared } from '@/shared/lib/store'
import { sessionApi } from '../api/sessionApi'
import type { User } from './types'

export interface SessionState {
  user: User | null
  initialized: boolean
  restoreError: string | null
}

const initialState: SessionState = { user: null, initialized: false, restoreError: null }

export const restoreSession = createAppAsyncThunk<User | null, void, { rejectValue: { message: string; unauthorized: boolean } }>(
  'session/restore',
  async (_, { extra, rejectWithValue }) => {
  if (!tokenStorage.get()) return null
  try {
    return await sessionApi.me(extra.http)
  } catch (error) {
    const unauthorized = error instanceof HttpError && error.status === 401
    if (unauthorized) tokenStorage.clear()
    return rejectWithValue({ message: toErrorMessage(error), unauthorized })
  }
  },
)

export const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    userReceived(state, action: PayloadAction<User>) {
      state.user = action.payload
      state.initialized = true
      state.restoreError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.restoreError = null
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload
        state.initialized = true
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.user = null
        if (action.payload?.unauthorized === false) {
          state.restoreError = action.payload.message
        } else {
          state.initialized = true
        }
      })
      .addCase(sessionCleared, () => ({ user: null, initialized: true, restoreError: null }))
  },
  selectors: {
    selectUser: (state) => state.user,
    selectIsAuthenticated: (state) => state.user !== null,
    selectSessionInitialized: (state) => state.initialized,
    selectRestoreError: (state) => state.restoreError,
  },
})

export const { userReceived } = sessionSlice.actions
export const { selectUser, selectIsAuthenticated, selectSessionInitialized, selectRestoreError } = sessionSlice.selectors
