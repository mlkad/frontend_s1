import { createListenerMiddleware, isAnyOf, isRejectedWithValue, type TypedStartListening } from '@reduxjs/toolkit'
import { networkSimulation } from '@/shared/api'
import { storage } from '@/shared/lib/storage'
import type { ThunkExtra } from '@/shared/lib/store'
import { restoreSession, userReceived } from '@/entities/session'
import { fetchProjects } from '@/entities/project'
import { analyticsInvalidated } from '@/entities/metric'
import { fetchNotifications, notificationPushed, toastShown, type NotificationKind } from '@/entities/notification'
import { PREFERENCES_KEY, preferencesChanged, preferencesReset, selectPreferences } from '@/entities/preference'
import { createTask } from '@/features/create-task'
import { moveTask } from '@/features/move-task'
import { deleteTask } from '@/features/delete-task'
import { updateProfile } from '@/features/edit-profile'
import { markAllNotificationsRead, markNotificationRead } from '@/features/mark-notifications-read'
import type { AppDispatch, RootState } from './rootReducer'

export const listenerMiddleware = createListenerMiddleware<RootState, AppDispatch, ThunkExtra>()

const startAppListening = listenerMiddleware.startListening as TypedStartListening<RootState, AppDispatch, ThunkExtra>

interface Alert {
  kind: NotificationKind
  title: string
  message: string
  link?: string
}

function announce(api: { dispatch: AppDispatch; getState: () => RootState }, alert: Alert, keepInInbox = true) {
  if (keepInInbox) api.dispatch(notificationPushed(alert))
  if (selectPreferences(api.getState()).toastsEnabled || alert.kind === 'error') {
    api.dispatch(toastShown({ kind: alert.kind, title: alert.title, message: alert.message }))
  }
}

export function registerListeners() {
  startAppListening({
    matcher: isAnyOf(createTask.fulfilled, moveTask.fulfilled, deleteTask.fulfilled),
    effect: async (_action, api) => {
      api.dispatch(analyticsInvalidated())
      api.cancelActiveListeners()
      await api.delay(400)
      void api.dispatch(fetchProjects())
    },
  })

  startAppListening({
    actionCreator: createTask.fulfilled,
    effect: (action, api) => {
      const task = action.payload
      announce(api, { kind: 'info', title: 'Task created', message: task.title, link: `/projects/${task.projectId}` })
    },
  })

  startAppListening({
    actionCreator: moveTask.fulfilled,
    effect: (action, api) => {
      const { task } = action.payload
      if (task.status === 'done') {
        announce(api, { kind: 'success', title: 'Task completed', message: task.title, link: `/projects/${task.projectId}` })
      }
    },
  })

  startAppListening({
    actionCreator: deleteTask.fulfilled,
    effect: (action, api) => {
      announce(api, { kind: 'info', title: 'Task deleted', message: action.payload.title }, false)
    },
  })

  startAppListening({
    actionCreator: updateProfile.fulfilled,
    effect: (_action, api) => announce(api, { kind: 'success', title: 'Profile saved', message: 'Your changes are visible to the team.' }, false),
  })

  startAppListening({
    matcher: isAnyOf(
      isRejectedWithValue(moveTask, deleteTask),
      isRejectedWithValue(createTask, updateProfile),
      isRejectedWithValue(markNotificationRead, markAllNotificationsRead),
    ),
    effect: (action, api) => {
      const reverted = moveTask.rejected.match(action) || deleteTask.rejected.match(action) || markNotificationRead.rejected.match(action)
      announce(
        api,
        {
          kind: 'error',
          title: reverted ? 'Change was undone' : 'Request failed',
          message: String((action as { payload?: unknown }).payload ?? 'The server did not respond'),
        },
        false,
      )
    },
  })

  startAppListening({
    matcher: isAnyOf(userReceived, restoreSession.fulfilled),
    effect: (action, api) => {
      if (restoreSession.fulfilled.match(action) && !action.payload) return
      void api.dispatch(fetchNotifications())
    },
  })

  startAppListening({
    matcher: isAnyOf(preferencesChanged, preferencesReset),
    effect: (_action, api) => {
      const prefs = selectPreferences(api.getState())
      storage.write(PREFERENCES_KEY, prefs)
      networkSimulation.set({ latencyMs: prefs.latencyMs, failureRate: prefs.failureRate })
    },
  })
}
