import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { storage } from '@/shared/lib/storage'

export interface PreferencesState {
  toastsEnabled: boolean
  latencyMs: number
  failureRate: number
}

export const PREFERENCES_KEY = 'taskflow.preferences'

const defaults: PreferencesState = { toastsEnabled: true, latencyMs: 600, failureRate: 0 }

export const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: (): PreferencesState => ({ ...defaults, ...storage.read<Partial<PreferencesState>>(PREFERENCES_KEY, {}) }),
  reducers: {
    preferencesChanged(state, action: PayloadAction<Partial<PreferencesState>>) {
      Object.assign(state, action.payload)
    },
    preferencesReset: () => defaults,
  },
  selectors: {
    selectPreferences: (state) => state,
    selectToastsEnabled: (state) => state.toastsEnabled,
  },
})

export const { preferencesChanged, preferencesReset } = preferencesSlice.actions
export const { selectPreferences, selectToastsEnabled } = preferencesSlice.selectors
