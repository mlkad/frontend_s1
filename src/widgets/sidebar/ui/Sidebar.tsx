import { useCallback } from 'react'
import { useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import { FolderKanban, Inbox, LayoutGrid, Settings } from 'lucide-react'
import { useInterval } from '@/shared/lib/hooks'
import { cn } from '@/shared/lib/format'
import { useAppDispatch } from '@/shared/lib/store'
import { Avatar, Count, Skeleton } from '@/shared/ui'
import { selectUser } from '@/entities/session'
import { ProjectSwatch, useProjects } from '@/entities/project'
import { fetchNotifications, selectUnreadCount } from '@/entities/notification'
import { LogoutButton } from '@/features/logout'
import { ThemeToggleButton } from '@/features/toggle-theme'
import './Sidebar.css'

const POLL_MS = 45_000

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const dispatch = useAppDispatch()
  const user = useSelector(selectUser)
  const unread = useSelector(selectUnreadCount)
  const { projects, status } = useProjects()

  const poll = useCallback(() => void dispatch(fetchNotifications()), [dispatch])
  useInterval(poll, POLL_MS)

  const link = ({ isActive }: { isActive: boolean }) => cn('nav__link', isActive && 'is-active')

  return (
    <nav className="sidebar" aria-label="Main">
      <div className="sidebar__brand">
        <span className="brand-mark" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        TaskFlow
      </div>

      <ul className="nav" onClick={onNavigate}>
        <li>
          <NavLink to="/" end className={link}>
            <LayoutGrid size={17} /> Overview
          </NavLink>
        </li>
        <li>
          <NavLink to="/projects" end className={link}>
            <FolderKanban size={17} /> Projects
          </NavLink>
        </li>
        <li>
          <NavLink to="/inbox" className={link}>
            <Inbox size={17} /> Inbox
            {unread > 0 && <Count value={unread} tone="accent" />}
          </NavLink>
        </li>
        <li>
          <NavLink to="/settings" className={link}>
            <Settings size={17} /> Settings
          </NavLink>
        </li>
      </ul>

      <div className="sidebar__section">
        <p className="sidebar__label">Projects</p>
        <ul className="nav nav--projects" onClick={onNavigate}>
          {status !== 'succeeded' && projects.length === 0
            ? [0, 1, 2].map((i) => (
                <li key={i} className="nav__skeleton">
                  <Skeleton height={14} />
                </li>
              ))
            : projects.map((p) => (
                <li key={p.id}>
                  <NavLink to={`/projects/${p.id}`} className={link}>
                    <ProjectSwatch color={p.color} />
                    <span className="nav__text">{p.name}</span>
                    <span className="nav__meta tabular">{p.taskCount - p.doneCount}</span>
                  </NavLink>
                </li>
              ))}
        </ul>
      </div>

      {user && (
        <div className="sidebar__user">
          <NavLink to="/profile" className="sidebar__me" onClick={onNavigate}>
            <Avatar name={user.name} color={user.avatarColor} size={34} />
            <span>
              <span className="sidebar__name">{user.name}</span>
              <span className="sidebar__role">{user.jobTitle}</span>
            </span>
          </NavLink>
          <ThemeToggleButton />
          <LogoutButton />
        </div>
      )}
    </nav>
  )
}
