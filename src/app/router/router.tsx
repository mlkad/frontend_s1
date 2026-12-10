import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { Spinner } from '@/shared/ui'
import { AppShell } from '../layouts/AppShell'
import { RequireAuth } from './RequireAuth'

const LoginPage = lazy(() => import('@/pages/login').then((m) => ({ default: m.LoginPage })))
const OverviewPage = lazy(() => import('@/pages/overview').then((m) => ({ default: m.OverviewPage })))
const ProjectsPage = lazy(() => import('@/pages/projects').then((m) => ({ default: m.ProjectsPage })))
const ProjectBoardPage = lazy(() => import('@/pages/project-board').then((m) => ({ default: m.ProjectBoardPage })))
const InboxPage = lazy(() => import('@/pages/inbox').then((m) => ({ default: m.InboxPage })))
const ProfilePage = lazy(() => import('@/pages/profile').then((m) => ({ default: m.ProfilePage })))
const SettingsPage = lazy(() => import('@/pages/settings').then((m) => ({ default: m.SettingsPage })))
const NotFoundPage = lazy(() => import('@/pages/not-found').then((m) => ({ default: m.NotFoundPage })))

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
