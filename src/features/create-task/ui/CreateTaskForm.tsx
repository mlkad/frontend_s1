import { useState, type FormEvent } from 'react'
import { useAppDispatch } from '@/shared/lib/store'
import { Button, Field, Segmented } from '@/shared/ui'
import { STATUS_LABEL, TASK_STATUSES, type TaskPriority, type TaskStatus } from '@/entities/task'
import { createTask } from '../model/createTask'

interface CreateTaskFormProps {
  projectId: string
  initialStatus?: TaskStatus
  onDone: () => void
}

const PRIORITIES: ReadonlyArray<{ value: TaskPriority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

export function CreateTaskForm({ projectId, initialStatus = 'todo', onDone }: CreateTaskFormProps) {
  const dispatch = useAppDispatch()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>(initialStatus)
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const titleError = touched && title.trim().length < 3 ? 'Give the task a title of at least 3 characters' : null

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (title.trim().length < 3) return
    setSaving(true)
    setError(null)
    const result = await dispatch(
      createTask({
        projectId,
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate ? new Date(`${dueDate}T18:00:00`).toISOString() : null,
      }),
    )
    setSaving(false)
    if (createTask.rejected.match(result)) setError(result.payload ?? 'Could not create the task')
    else onDone()
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      <Field label="Title" error={titleError}>
        <input
          className="input"
          value={title}
          autoFocus
          placeholder="What needs to happen?"
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => setTouched(true)}
        />
      </Field>
      <Field label="Details" hint="Optional">
        <textarea className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <div className="form-row">
        <Field label="Column">
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
            {TASK_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {STATUS_LABEL[s.id]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Due date">
          <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </Field>
      </div>
      <div className="field">
        <span className="field__label">Priority</span>
        <Segmented label="Priority" value={priority} options={PRIORITIES} onChange={setPriority} />
      </div>
      {error && <p className="field__error">{error}</p>}
      <div className="form-actions form-actions--end">
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          Create task
        </Button>
      </div>
    </form>
  )
}
