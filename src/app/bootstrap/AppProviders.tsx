import { useEffect, useState, type ReactNode } from 'react'
import { Provider } from 'react-redux'
import { ThemeProvider } from '@/shared/lib/theme'
import { restoreSession } from '@/entities/session'
import { ensureListeners, setupStore, type AppStore } from '../state/store'

function SessionBootstrap({ store, children }: { store: AppStore; children: ReactNode }) {
  useEffect(() => {
    void store.dispatch(restoreSession())
  }, [store])
  return <>{children}</>
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [store] = useState(() => {
    ensureListeners()
    return setupStore()
  })
  return (
    <Provider store={store}>
      <ThemeProvider>
        <SessionBootstrap store={store}>{children}</SessionBootstrap>
      </ThemeProvider>
    </Provider>
  )
}
