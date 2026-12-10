import { describe, expect, it, vi } from 'vitest'
import { HttpError, type HttpClient } from '@/shared/api'
import { sessionCleared } from '@/shared/lib/store'
import { taskUpserted, type Task } from '@/entities/task'
import { moveTask } from '@/features/move-task'
import { logout } from '@/features/logout'
import { ensureListeners, setupStore } from './store'

const baseTask: Task = {
  id: 't1',
  projectId: 'p1',
  title: 'Ship the board',
  description: '',
  status: 'in_progress',
  priority: 'high',
  dueDate: null,
  assignee: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  completedAt: null,
}

function fakeHttp(overrides: Partial<HttpClient> = {}): HttpClient {
  return {
    get: vi.fn(async () => []) as HttpClient['get'],
    post: vi.fn(async () => undefined) as HttpClient['post'],
    patch: vi.fn(async (_url: string, body: unknown) => ({ ...baseTask, ...(body as object), completedAt: '2026-12-10T10:00:00.000Z' })) as HttpClient['patch'],
    delete: vi.fn(async () => undefined) as HttpClient['delete'],
    ...overrides,
  }
}

function createStore(http: HttpClient) {
  ensureListeners()
  const store = setupStore(http)
  store.dispatch(taskUpserted(baseTask))
  return store
}

describe('moveTask (optimistic update)', () => {
  it('updates the board before the server answers and keeps the server result', async () => {
    let resolve!: (t: Task) => void
    const http = fakeHttp({ patch: vi.fn(() => new Promise((r) => (resolve = r as (t: Task) => void))) as HttpClient['patch'] })
    const store = createStore(http)

    const pending = store.dispatch(moveTask({ id: 't1', status: 'done' }))
    expect(store.getState().task.entities.t1.status).toBe('done')

    resolve({ ...baseTask, status: 'done', completedAt: '2026-12-10T10:00:00.000Z' })
    await pending
    expect(store.getState().task.entities.t1.completedAt).toBe('2026-12-10T10:00:00.000Z')
  })

  it('rolls back and reports an error when the request fails', async () => {
    const http = fakeHttp({ patch: vi.fn(async () => Promise.reject(new HttpError(503, 'Server down'))) as HttpClient['patch'] })
    const store = createStore(http)

    const result = await store.dispatch(moveTask({ id: 't1', status: 'done' }))

    expect(moveTask.rejected.match(result)).toBe(true)
    expect(store.getState().task.entities.t1.status).toBe('in_progress')
    expect(store.getState().notification.toasts.at(-1)).toMatchObject({ kind: 'error', title: 'Change was undone', message: 'Server down' })
  })

  it('skips the request when the task is already in that column', async () => {
    const http = fakeHttp()
    const store = createStore(http)
    await store.dispatch(moveTask({ id: 't1', status: 'in_progress' }))
    expect(http.patch).not.toHaveBeenCalled()
  })
})

describe('communication between independent slices', () => {
  it('completing a task adds a notification and marks analytics as stale', async () => {
    const store = createStore(fakeHttp())
    await store.dispatch(moveTask({ id: 't1', status: 'done' }))

    const state = store.getState()
    const notifications = Object.values(state.notification.entities)
    expect(notifications.some((n) => n.title === 'Task completed' && n.message === 'Ship the board')).toBe(true)
    expect(state.metric.stale).toBe(true)
  })

  it('logout clears every feature without knowing about them', async () => {
    const store = createStore(fakeHttp())
    await store.dispatch(moveTask({ id: 't1', status: 'done' }))
    await store.dispatch(logout())

    const state = store.getState()
    expect(state.task.ids).toHaveLength(0)
    expect(state.notification.ids).toHaveLength(0)
    expect(state.session.user).toBeNull()
    expect(sessionCleared.type).toBe('session/cleared')
  })
})
