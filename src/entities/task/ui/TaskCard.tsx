import type { HTMLAttributes, ReactNode } from 'react'
import { CalendarDays } from 'lucide-react'
import { cn, formatDate, isOverdue } from '@/shared/lib/format'
import { Avatar } from '@/shared/ui'
import { PRIORITY_LABEL } from '../config/statuses'
import type { Task } from '../model/types'

interface TaskCardProps extends HTMLAttributes<HTMLElement> {
  task: Task
  actions?: ReactNode
  pending?: boolean
}

export function TaskCard({ task, actions, pending, className, ...rest }: TaskCardProps) {
  const overdue = isOverdue(task.dueDate, task.status === 'done')
  return (
    <article
      className={cn('task-card', `task-card--${task.priority}`, task.status === 'done' && 'task-card--done', pending && 'is-pending', className)}
      {...rest}
    >
      <div className="task-card__top">
        <PriorityMark priority={task.priority} />
        {actions && <div className="task-card__actions">{actions}</div>}
      </div>
      <h4 className="task-card__title">{task.title}</h4>
      {task.description && <p className="task-card__desc">{task.description}</p>}
      <footer className="task-card__meta">
        {task.dueDate ? (
          <span className={cn('due', overdue && 'due--overdue')}>
            <CalendarDays size={14} aria-hidden />
            {overdue ? `Overdue, ${formatDate(task.dueDate)}` : formatDate(task.dueDate)}
          </span>
        ) : (
          <span className="due due--none">No due date</span>
        )}
        {task.assignee && <Avatar name={task.assignee.name} color={task.assignee.color} size={22} />}
      </footer>
    </article>
  )
}

export function PriorityMark({ priority }: { priority: Task['priority'] }) {
  return (
    <span className={cn('priority', `priority--${priority}`)}>
      <span className="priority__bars" aria-hidden>
        <i />
        <i />
        <i />
      </span>
      {PRIORITY_LABEL[priority]}
    </span>
  )
}
