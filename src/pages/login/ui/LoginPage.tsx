import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'
import { useDocumentTitle } from '@/shared/lib/hooks'
import { selectIsAuthenticated } from '@/entities/session'
import { LoginForm } from '@/features/auth-by-email'
import './LoginPage.css'

export default function LoginPage() {
  useDocumentTitle('Sign in')
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  if (isAuthenticated) return <Navigate to={from} replace />

  return (
    <main className="login">
      <section className="login__form">
        <div className="login__brand">
          <span className="brand-mark" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          TaskFlow
        </div>
        <div className="login__intro">
          <h1>Sign in to your workspace</h1>
          <p className="muted">Plan projects, move tasks across the board and see how the week is going.</p>
        </div>
        <LoginForm />
        <p className="login__demo">
          Demo account is filled in: <strong>demo@taskflow.dev</strong> / <strong>demo123</strong>
        </p>
      </section>
      <section className="login__preview" aria-hidden>
        <div className="mini-board">
          {[
            { k: 'todo', title: 'To do', cards: [78, 54, 66] },
            { k: 'in_progress', title: 'In progress', cards: [62, 84] },
            { k: 'done', title: 'Done', cards: [70, 48, 58, 40] },
          ].map((c) => (
            <div key={c.k} className={`mini-col mini-col--${c.k}`}>
              <span className="mini-col__title">{c.title}</span>
              {c.cards.map((w, i) => (
                <span key={i} className="mini-card">
                  <i style={{ width: `${w}%` }} />
                  <i style={{ width: `${w - 22}%` }} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
