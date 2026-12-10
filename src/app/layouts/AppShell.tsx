import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { IconButton } from '@/shared/ui'
import { Sidebar } from '@/widgets/sidebar'
import './AppShell.css'

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    document.querySelector<HTMLElement>('.shell__main')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={drawerOpen ? 'shell is-drawer-open' : 'shell'}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className="shell__side">
        <Sidebar onNavigate={() => setDrawerOpen(false)} />
      </aside>
      <div className="shell__scrim" onClick={() => setDrawerOpen(false)} aria-hidden />
      <div className="shell__mobile-bar">
        <IconButton label="Open menu" onClick={() => setDrawerOpen(true)}>
          <Menu size={20} />
        </IconButton>
        <span className="shell__mobile-title">TaskFlow</span>
      </div>
      <main id="main" className="shell__main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
