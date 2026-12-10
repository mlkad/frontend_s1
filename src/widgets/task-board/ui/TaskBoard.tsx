import { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { Plus } from 'lucide-react'
import { cn } from '@/shared/lib/format'
import { AsyncView, Button, Modal, Skeleton } from '@/shared/ui'
import {
  makeSelectBoard,
  TASK_STATUSES,
  TaskCard,
  useProjectTasks,
  type TaskRootState,
  type TaskStatus,
} from '@/entities/task'
import { CreateTaskForm } from '@/features/create-task'
import { DeleteTaskButton } from '@/features/delete-task'
import { TaskFilterBar, useTaskFilter } from '@/features/filter-tasks'
import { MoveTaskMenu, useTaskDnd } from '@/features/move-task'
import './TaskBoard.css'

const EMPTY_HINT: Record<TaskStatus, string> = {
  todo: 'Nothing waiting. Add a task or drag one back here.',
  in_progress: 'Drag a task here when you start on it.',
  done: 'Finished tasks land here.',
}

export function TaskBoard({ projectId }: { projectId: string }) {
  const { status, error, reload } = useProjectTasks(projectId)
  const filterState = useTaskFilter()
  const selectBoard = useMemo(() => makeSelectBoard(), [])
  const columns = useSelector((root: TaskRootState) => selectBoard(root, projectId, filterState.filter))
  const { draggingId, overColumn, draggableProps, dropZoneProps } = useTaskDnd()
  const [createIn, setCreateIn] = useState<TaskStatus | null>(null)

  const total = columns.todo.length + columns.in_progress.length + columns.done.length

  return (
    <div className="board">
      <div className="board__toolbar">
        <TaskFilterBar state={filterState} />
        <Button icon={<Plus size={16} />} onClick={() => setCreateIn('todo')}>
          New task
        </Button>
      </div>

      <AsyncView status={status} error={error} hasData={status === 'succeeded' || total > 0} onRetry={reload} skeleton={<BoardSkeleton />}>
        {filterState.active && total === 0 && <p className="board__no-match">No tasks match these filters.</p>}
        <div className="board__columns">
          {TASK_STATUSES.map(({ id, label }) => {
            const tasks = columns[id]
            return (
              <section
                key={id}
                className={cn('column', `column--${id}`, overColumn === id && 'is-over')}
                aria-label={label}
                {...dropZoneProps(id)}
              >
                <header className="column__head">
                  <h2 className="column__title">{label}</h2>
                  <span className="column__count tabular">{tasks.length}</span>
                </header>
                <ol className="column__list">
                  {tasks.map((task) => (
                    <li key={task.id}>
                      <TaskCard
                        task={task}
                        className={cn(draggingId === task.id && 'is-dragging')}
                        {...draggableProps(task.id)}
                        actions={
                          <>
                            <MoveTaskMenu task={task} />
                            <DeleteTaskButton task={task} />
                          </>
                        }
                      />
                    </li>
                  ))}
                </ol>
                {tasks.length === 0 && <p className="column__empty">{EMPTY_HINT[id]}</p>}
                {id !== 'done' && (
                  <button type="button" className="column__add" onClick={() => setCreateIn(id)}>
                    <Plus size={15} /> Add task
                  </button>
                )}
              </section>
            )
          })}
        </div>
      </AsyncView>

      <Modal open={createIn !== null} title="New task" onClose={() => setCreateIn(null)}>
        {createIn && <CreateTaskForm projectId={projectId} initialStatus={createIn} onDone={() => setCreateIn(null)} />}
      </Modal>
    </div>
  )
}

function BoardSkeleton() {
  return (
    <div className="board__columns" aria-busy>
      {[0, 1, 2].map((c) => (
        <div key={c} className="column">
          <Skeleton height={18} width="40%" />
          {[0, 1, 2].slice(0, 3 - c).map((i) => (
            <Skeleton key={i} height={96} style={{ marginTop: 12 }} />
          ))}
        </div>
      ))}
    </div>
  )
}
