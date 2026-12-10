export type NotificationKind = 'info' | 'success' | 'warning' | 'error'

export interface AppNotification {
  id: string
  kind: NotificationKind
  title: string
  message: string
  read: boolean
  createdAt: string
  link?: string
}

export interface Toast {
  id: string
  kind: NotificationKind
  title: string
  message?: string
}
