import { describe, expect, it } from 'vitest'
import type { Task } from './types'
import { makeSelectBoard, taskSlice, taskStatusSet, taskUpserted, type TaskRootState } from './taskSlice'

const task = (over: Partial<Task>): Task => ({
  id: 't1',
  projectId: 'p1',
  title: 'Task',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: null,
  assignee: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  completedAt: null,
  ...over,
})

const stateWith = (tasks: Task[]): TaskRootState => ({
  task: tasks.reduce((s, t) => taskSlice.reducer(s, taskUpserted(t)), taskSlice.getInitialState()),
})

describe('task slice', () => {
  it('sets completedAt when a task is moved to done and clears it when moved back', () => {
    let state = taskSlice.reducer(undefined, taskUpserted(task({})))
    state = taskSlice.reducer(state, taskStatusSet({ id: 't1', status: 'done' }))
    expect(state.entities.t1.completedAt).not.toBeNull()
    state = taskSlice.reducer(state, taskStatusSet({ id: 't1', status: 'todo' }))
    expect(state.entities.t1.completedAt).toBeNull()
  })

  it('groups a project into columns, filters by query and priority, sorts by priority', () => {
    const root = stateWith([
      task({ id: 'a', title: 'Write docs', priority: 'low' }),
      task({ id: 'b', title: 'Fix login', priority: 'high' }),
      task({ id: 'c', title: 'Fix header', priority: 'medium', status: 'done' }),
      task({ id: 'd', title: 'Other project', projectId: 'p2' }),
    ])
    const select = makeSelectBoard()

    const all = select(root, 'p1', { query: '', priority: 'all' })
    expect(all.todo.map((t) => t.id)).toEqual(['b', 'a'])
    expect(all.done.map((t) => t.id)).toEqual(['c'])

    const fix = select(root, 'p1', { query: 'fix', priority: 'all' })
    expect([...fix.todo, ...fix.done].map((t) => t.id)).toEqual(['b', 'c'])

    const high = select(root, 'p1', { query: '', priority: 'high' })
    expect(high.todo.map((t) => t.id)).toEqual(['b'])
  })

  it('returns the same columns object when inputs do not change', () => {
    const root = stateWith([task({})])
    const select = makeSelectBoard()
    const filter = { query: '', priority: 'all' as const }
    expect(select(root, 'p1', filter)).toBe(select(root, 'p1', filter))
  })
})
