import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Circle, Inbox } from 'lucide-react'
import { useAppDispatch } from '@/shared/lib/store'
import { AsyncView, EmptyState, IconButton, Panel, Segmented, Skeleton } from '@/shared/ui'
import {
  fetchNotifications,
  NotificationItem,
  selectAllNotifications,
  selectNotificationsError,
  selectNotificationsStatus,
  type AppNotification,
} from '@/entities/notification'
import { MarkAllReadButton, markNotificationRead } from '@/features/mark-notifications-read'
import './NotificationFeed.css'

type View = 'all' | 'unread'

const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString()

export function NotificationFeed() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const items = useSelector(selectAllNotifications)
  const status = useSelector(selectNotificationsStatus)
  const error = useSelector(selectNotificationsError)
  const [view, setView] = useState<View>('all')

  useEffect(() => {
    if (status === 'idle') void dispatch(fetchNotifications())
  }, [status, dispatch])

  const unreadCount = items.filter((n) => !n.read).length
  const visible = view === 'unread' ? items.filter((n) => !n.read) : items
  const groups: Array<[string, AppNotification[]]> = [
    ['Today', visible.filter((n) => isToday(n.createdAt))],
    ['Earlier', visible.filter((n) => !isToday(n.createdAt))],
  ]

  const open = (n: AppNotification) => {
    if (!n.read) void dispatch(markNotificationRead(n.id))
    if (n.link) navigate(n.link)
  }

  return (
    <Panel className="feed">
      <div className="feed__toolbar">
        <Segmented<View>
          label="Show"
          value={view}
          onChange={setView}
          options={[
            { value: 'all', label: 'All' },
            { value: 'unread', label: `Unread (${unreadCount})` },
          ]}
        />
        <MarkAllReadButton disabled={unreadCount === 0} />
      </div>
      <AsyncView
        status={status}
        error={error}
        hasData={items.length > 0 || status === 'succeeded'}
        onRetry={() => void dispatch(fetchNotifications())}
        skeleton={
          <div className="stack">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} height={52} />
            ))}
          </div>
        }
      >
        {visible.length === 0 ? (
          <EmptyState
            icon={<Inbox size={28} />}
            title={view === 'unread' ? 'You’re all caught up' : 'No notifications yet'}
            hint="Task updates and alerts will appear here."
          />
        ) : (
          groups
            .filter(([, list]) => list.length > 0)
            .map(([label, list]) => (
              <section key={label} className="feed__group">
                <h3 className="feed__label">{label}</h3>
                <ul className="feed__list">
                  {list.map((n) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      onOpen={() => open(n)}
                      actions={
                        !n.read && (
                          <IconButton label="Mark as read" size="sm" onClick={() => void dispatch(markNotificationRead(n.id))}>
                            <Circle size={9} fill="currentColor" />
                          </IconButton>
                        )
                      }
                    />
                  ))}
                </ul>
              </section>
            ))
        )}
      </AsyncView>
    </Panel>
  )
}
