import { useState, type FormEvent } from 'react'
import { Check } from 'lucide-react'
import { useAppDispatch, type RequestStatus } from '@/shared/lib/store'
import { Avatar, Button, Field } from '@/shared/ui'
import type { User } from '@/entities/session'
import { updateProfile } from '../model/updateProfile'

const COLORS = ['#2c44d4', '#0f8b8d', '#2b8a57', '#c98400', '#c2372f', '#8a4fd3']

export function ProfileForm({ user }: { user: User }) {
  const dispatch = useAppDispatch()
  const [name, setName] = useState(user.name)
  const [jobTitle, setJobTitle] = useState(user.jobTitle)
  const [avatarColor, setAvatarColor] = useState(user.avatarColor)
  const [status, setStatus] = useState<RequestStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  const dirty = name !== user.name || jobTitle !== user.jobTitle || avatarColor !== user.avatarColor
  const nameError = name.trim().length < 2 ? 'Enter at least 2 characters' : null

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (nameError) return
    setStatus('loading')
    setError(null)
    const result = await dispatch(updateProfile({ name: name.trim(), jobTitle: jobTitle.trim(), avatarColor }))
    if (updateProfile.rejected.match(result)) {
      setStatus('failed')
      setError(result.payload ?? 'Could not save your profile')
    } else {
      setStatus('succeeded')
    }
  }

  return (
    <form className="profile-form" onSubmit={onSubmit}>
      <div className="profile-form__identity">
        <Avatar name={name || user.name} color={avatarColor} size={64} />
        <div>
          <p className="profile-form__name">{name || user.name}</p>
          <p className="muted">{user.email}</p>
        </div>
      </div>
      <div className="stack">
        <Field label="Full name" error={nameError}>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Job title" hint="Shown next to your name in the sidebar">
          <input className="input" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
        </Field>
        <fieldset className="swatches">
          <legend className="field__label">Avatar colour</legend>
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className="swatch"
              style={{ background: c }}
              aria-label={`Use colour ${c}`}
              aria-pressed={c === avatarColor}
              onClick={() => setAvatarColor(c)}
            >
              {c === avatarColor && <Check size={14} />}
            </button>
          ))}
        </fieldset>
        {error && <p className="field__error">{error}</p>}
        <div className="form-actions">
          <Button type="submit" loading={status === 'loading'} disabled={!dirty || !!nameError}>
            Save profile
          </Button>
          {status === 'succeeded' && !dirty && <span className="muted">Profile saved</span>}
        </div>
      </div>
    </form>
  )
}
