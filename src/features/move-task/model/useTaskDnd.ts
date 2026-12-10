import { useCallback, useState, type DragEvent } from 'react'
import { useAppDispatch } from '@/shared/lib/store'
import type { TaskStatus } from '@/entities/task'
import { moveTask } from './moveTask'

const MIME = 'application/x-taskflow-task'

export function useTaskDnd() {
  const dispatch = useAppDispatch()
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null)

  const draggableProps = useCallback(
    (taskId: string) => ({
      draggable: true,
      onDragStart: (event: DragEvent) => {
        event.dataTransfer.setData(MIME, taskId)
        event.dataTransfer.effectAllowed = 'move'
        setDraggingId(taskId)
      },
      onDragEnd: () => {
        setDraggingId(null)
        setOverColumn(null)
      },
    }),
    [],
  )

  const dropZoneProps = useCallback(
    (status: TaskStatus) => ({
      onDragOver: (event: DragEvent) => {
        if (!event.dataTransfer.types.includes(MIME)) return
        event.preventDefault()
        event.dataTransfer.dropEffect = 'move'
        setOverColumn(status)
      },
      onDragLeave: (event: DragEvent) => {
        if (!(event.currentTarget as Node).contains(event.relatedTarget as Node | null)) setOverColumn(null)
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault()
        const id = event.dataTransfer.getData(MIME)
        setOverColumn(null)
        setDraggingId(null)
        if (id) void dispatch(moveTask({ id, status }))
      },
    }),
    [dispatch],
  )

  return { draggingId, overColumn, draggableProps, dropZoneProps }
}
