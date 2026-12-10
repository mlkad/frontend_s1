import './MoveTaskMenu.css'
import { ArrowRightLeft } from 'lucide-react'
import { useAppDispatch } from '@/shared/lib/store'
import { TASK_STATUSES, type Task, type TaskStatus } from '@/entities/task'
import { moveTask } from '../model/moveTask'

export function MoveTaskMenu({ task }: { task: Task }) {
  const dispatch = useAppDispatch()
  return (
    <label className="move-menu" title="Move to another column">
      <ArrowRightLeft size={14} aria-hidden />
      <span className="visually-hidden">Move “{task.title}” to</span>
      <select value={task.status} onChange={(e) => void dispatch(moveTask({ id: task.id, status: e.target.value as TaskStatus }))}>
        {TASK_STATUSES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
    </label>
  )
}
