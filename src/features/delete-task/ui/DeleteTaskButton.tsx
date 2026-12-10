import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useAppDispatch } from '@/shared/lib/store'
import { Button, IconButton, Modal } from '@/shared/ui'
import type { Task } from '@/entities/task'
import { deleteTask } from '../model/deleteTask'

export function DeleteTaskButton({ task }: { task: Task }) {
  const dispatch = useAppDispatch()
  const [open, setOpen] = useState(false)

  return (
    <>
      <IconButton label="Delete task" size="sm" onClick={() => setOpen(true)}>
        <Trash2 size={14} />
      </IconButton>
      <Modal open={open} title="Delete this task?" onClose={() => setOpen(false)}>
        <p className="muted">“{task.title}” will be removed from the board. This can't be undone.</p>
        <div className="form-actions form-actions--end">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Keep task
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setOpen(false)
              void dispatch(deleteTask(task.id))
            }}
          >
            Delete task
          </Button>
        </div>
      </Modal>
    </>
  )
}
