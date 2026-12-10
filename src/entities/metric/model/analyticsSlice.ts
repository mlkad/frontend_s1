import { createSlice } from '@reduxjs/toolkit'
import { toErrorMessage } from '@/shared/api'
import { createAppAsyncThunk, sessionCleared, type RequestStatus } from '@/shared/lib/store'
import { analyticsApi } from '../api/analyticsApi'
import type { AnalyticsSummary } from './types'

interface AnalyticsState {
  summary: AnalyticsSummary | null
  status: RequestStatus
  error: string | null
  stale: boolean
  updatedAt: string | null
}

const initialState: AnalyticsState = { summary: null, status: 'idle', error: null, stale: false, updatedAt: null }

export const fetchAnalytics = createAppAsyncThunk(
  'analytics/fetchSummary',
  async (_: void, { extra, rejectWithValue }) => {
    try {
      return await analyticsApi.summary(extra.http)
    } catch (error) {
      return rejectWithValue(toErrorMessage(error))
    }
  },
  {
    condition: (_, { getState }) => (getState() as { analytics: AnalyticsState }).analytics.status !== 'loading',
  },
)

export const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    analyticsInvalidated(state) {
      state.stale = true
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalytics.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.summary = action.payload
        state.stale = false
        state.updatedAt = new Date().toISOString()
      })
      .addCase(fetchAnalytics.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load analytics'
      })
      .addCase(sessionCleared, () => initialState)
  },
  selectors: {
    selectAnalytics: (state) => state,
  },
})

export const { analyticsInvalidated } = analyticsSlice.actions
export const { selectAnalytics } = analyticsSlice.selectors
