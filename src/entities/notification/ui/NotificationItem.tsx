import './NotificationItem.css'
import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { cn, relativeTime } from '@/shared/lib/format'
import type { AppNotification, NotificationKind } from '../model/types'

const ICONS: Record<NotificationKind, ReactNode> = {
  info: <Info size={16} />,
  success: <CheckCircle2 size={16} />,
  warning: <AlertTriangle size={16} />,
  error: <XCircle size={16} />,
}

export function NotificationIcon({ kind }: { kind: NotificationKind }) {
  return <span className={cn('n-icon', `n-icon--${kind}`)}>{ICONS[kind]}</span>
}

interface NotificationItemProps {
  notification: AppNotification
  compact?: boolean
  actions?: ReactNode
  onOpen?: () => void
}

export function NotificationItem({ notification, compact, actions, onOpen }: NotificationItemProps) {
  return (
    <li className={cn('n-item', !notification.read && 'n-item--unread', compact && 'n-item--compact')}>
      <NotificationIcon kind={notification.kind} />
      <button type="button" className="n-item__body" onClick={onOpen}>
        <span className="n-item__title">{notification.title}</span>
        <span className="n-item__msg">{notification.message}</span>
        <time className="n-item__time" dateTime={notification.createdAt}>
          {relativeTime(notification.createdAt)}
        </time>
      </button>
      {actions}
    </li>
  )
}
