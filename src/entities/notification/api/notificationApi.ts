import type { HttpClient } from '@/shared/api'
import type { AppNotification } from '../model/types'

export const notificationApi = {
  list: (http: HttpClient) => http.get<AppNotification[]>('/notifications'),
  markRead: (http: HttpClient, id: string) => http.patch<AppNotification>(`/notifications/${id}`, { read: true }),
  markAllRead: (http: HttpClient) => http.post<void>('/notifications/read-all'),
}
