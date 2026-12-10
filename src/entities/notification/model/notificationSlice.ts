import { createEntityAdapter, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'
import { toErrorMessage } from '@/shared/api'
import { createAppAsyncThunk, initialAsyncState, sessionCleared, type AsyncState } from '@/shared/lib/store'
import { notificationApi } from '../api/notificationApi'
import type { AppNotification, NotificationKind, Toast } from './types'

const adapter = createEntityAdapter<AppNotification>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
})

interface NotificationExtra extends AsyncState {
  toasts: Toast[]
}

type NotificationState = ReturnType<typeof adapter.getInitialState<NotificationExtra>>
interface NotificationRootState {
  notification: NotificationState
}

const initialState: NotificationState = adapter.getInitialState<NotificationExtra>({ ...initialAsyncState, toasts: [] })

export const fetchNotifications = createAppAsyncThunk('notification/fetchAll', async (_: void, { extra, rejectWithValue }) => {
  try {
    return await notificationApi.list(extra.http)
  } catch (error) {
    return rejectWithValue(toErrorMessage(error))
  }
})

interface PushPayload {
  kind: NotificationKind
  title: string
  message: string
  link?: string
}

export const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    notificationPushed: {
      reducer(state, action: PayloadAction<AppNotification>) {
        adapter.addOne(state, action.payload)
      },
      prepare(payload: PushPayload) {
        return { payload: { ...payload, id: nanoid(), read: false, createdAt: new Date().toISOString() } }
      },
    },
    notificationRead(state, action: PayloadAction<string>) {
      const item = state.entities[action.payload]
      if (item) item.read = true
    },
    notificationUnread(state, action: PayloadAction<string>) {
      const item = state.entities[action.payload]
      if (item) item.read = false
    },
    allNotificationsRead(state) {
      for (const id of state.ids) state.entities[id].read = true
    },
    toastShown: {
      reducer(state, action: PayloadAction<Toast>) {
        state.toasts = [...state.toasts.slice(-3), action.payload]
      },
      prepare(toast: Omit<Toast, 'id'>) {
        return { payload: { ...toast, id: nanoid() } }
      },
    },
    toastDismissed(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded'
        const serverIds = new Set(action.payload.map((n) => n.id))
        const localOnly = Object.values(state.entities).filter((n) => !n.id.startsWith('srv-') && !serverIds.has(n.id))
        adapter.setAll(state, [...action.payload, ...localOnly])
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load notifications'
      })
      .addCase(sessionCleared, () => initialState)
  },
})

export const {
  notificationPushed,
  notificationRead,
  notificationUnread,
  allNotificationsRead,
  toastShown,
  toastDismissed,
} = notificationSlice.actions

const adapterSelectors = adapter.getSelectors((root: NotificationRootState) => root.notification)
export const selectAllNotifications = adapterSelectors.selectAll
export const selectNotificationById = adapterSelectors.selectById
export const selectUnreadCount = (root: NotificationRootState) =>
  adapterSelectors.selectAll(root).filter((n) => !n.read).length
export const selectNotificationsStatus = (root: NotificationRootState) => root.notification.status
export const selectNotificationsError = (root: NotificationRootState) => root.notification.error
export const selectToasts = (root: NotificationRootState) => root.notification.toasts
