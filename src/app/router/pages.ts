import { lazy } from 'react'

export const LoginPage = lazy(() => import('@/pages/login').then((m) => ({ default: m.LoginPage })))
export const OverviewPage = lazy(() => import('@/pages/overview').then((m) => ({ default: m.OverviewPage })))
export const ProjectsPage = lazy(() => import('@/pages/projects').then((m) => ({ default: m.ProjectsPage })))
export const ProjectBoardPage = lazy(() => import('@/pages/project-board').then((m) => ({ default: m.ProjectBoardPage })))
export const InboxPage = lazy(() => import('@/pages/inbox').then((m) => ({ default: m.InboxPage })))
export const ProfilePage = lazy(() => import('@/pages/profile').then((m) => ({ default: m.ProfilePage })))
export const SettingsPage = lazy(() => import('@/pages/settings').then((m) => ({ default: m.SettingsPage })))
export const NotFoundPage = lazy(() => import('@/pages/not-found').then((m) => ({ default: m.NotFoundPage })))
