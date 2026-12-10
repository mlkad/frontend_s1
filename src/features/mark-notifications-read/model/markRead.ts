import { toErrorMessage } from '@/shared/api'
import { createAppAsyncThunk } from '@/shared/lib/store'
import { allNotificationsRead, notificationApi, notificationRead, notificationUnread } from '@/entities/notification'

const isServerId = (id: string) => id.startsWith('srv-')

export const markNotificationRead = createAppAsyncThunk(
  'notification/markRead',
  async (id: string, { extra, dispatch, rejectWithValue }) => {
    dispatch(notificationRead(id))
    if (!isServerId(id)) return id
    try {
      await notificationApi.markRead(extra.http, id)
      return id
    } catch (error) {
      dispatch(notificationUnread(id))
      return rejectWithValue(toErrorMessage(error))
    }
  },
)

export const markAllNotificationsRead = createAppAsyncThunk(
  'notification/markAllRead',
  async (_: void, { extra, dispatch, rejectWithValue }) => {
    dispatch(allNotificationsRead())
    try {
      await notificationApi.markAllRead(extra.http)
    } catch (error) {
      return rejectWithValue(toErrorMessage(error))
    }
  },
)
