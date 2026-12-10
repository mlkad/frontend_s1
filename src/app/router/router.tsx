import { Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { Spinner } from '@/shared/ui'
import { AppShell } from '../layouts/AppShell'
import { RequireAuth } from './RequireAuth'
import {
  LoginPage,
  OverviewPage,
  ProjectsPage,
  ProjectBoardPage,
  InboxPage,
  ProfilePage,
  SettingsPage,
  NotFoundPage,
} from './pages'

const page = (node: ReactNode) => <Suspense fallback={<Spinner />}>{node}</Suspense>

export const router = createBrowserRouter([
  { path: '/login', element: page(<LoginPage />) },
  {
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      { index: true, element: page(<OverviewPage />) },
      { path: 'projects', element: page(<ProjectsPage />) },
      { path: 'projects/:projectId', element: page(<ProjectBoardPage />) },
      { path: 'inbox', element: page(<InboxPage />) },
      { path: 'profile', element: page(<ProfilePage />) },
      { path: 'settings', element: page(<SettingsPage />) },
      { path: '*', element: page(<NotFoundPage />) },
    ],
  },
])