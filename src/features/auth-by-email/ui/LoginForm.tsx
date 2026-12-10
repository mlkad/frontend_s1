import { useState, type FormEvent } from 'react'
import { Button, Field } from '@/shared/ui'
import { useLogin } from '../model/useLogin'

export function LoginForm() {
  const { status, error, submit } = useLogin()
  const [email, setEmail] = useState('demo@taskflow.dev')
  const [password, setPassword] = useState('demo123')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    void submit({ email: email.trim(), password })
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      <Field label="Email">
        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
      </Field>
      <Field label="Password" error={error}>
        <input
          className="input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </Field>
      <Button type="submit" block loading={status === 'loading'}>
        Sign in
      </Button>
    </form>
  )
}
