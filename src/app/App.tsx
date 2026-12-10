import { RouterProvider } from 'react-router-dom'
import '@fontsource-variable/onest'
import './styles/tokens.css'
import './styles/base.css'
import '@/shared/ui'
import { ToastStack } from '@/widgets/toast-stack'
import { AppProviders } from './bootstrap/AppProviders'
import { router } from './router/router'

export function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
      <ToastStack />
    </AppProviders>
  )
}
