import { configureStore } from '@reduxjs/toolkit'
import { networkSimulation, type HttpClient } from '@/shared/api'
import { createServices } from './services'
import { listenerMiddleware, registerListeners } from './listeners'
import { rootReducer } from './rootReducer'

export function setupStore(http?: HttpClient) {
  const services = createServices(http)
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault({ thunk: { extraArgument: services } }).prepend(listenerMiddleware.middleware),
  })
  const { latencyMs, failureRate } = store.getState().preferences
  networkSimulation.set({ latencyMs, failureRate })
  return store
}

export type AppStore = ReturnType<typeof setupStore>
export type { AppDispatch, RootState } from './rootReducer'

let registered = false
export function ensureListeners() {
  if (registered) return
  registered = true
  registerListeners()
}
