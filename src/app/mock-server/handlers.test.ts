import { describe, expect, it } from 'vitest'
import { mockHandler, resetMockDb } from './handlers'

const call = (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: unknown, token: string | null = 'mock-token-u-1') =>
  mockHandler({ method, path, body, token })

describe('mock REST API', () => {
  it('rejects wrong credentials and protects private routes', () => {
    resetMockDb()
    expect(call('POST', '/auth/login', { email: 'demo@taskflow.dev', password: 'nope' }, null).status).toBe(401)
    expect(call('GET', '/projects', undefined, null).status).toBe(401)
    expect(call('POST', '/auth/login', { email: 'demo@taskflow.dev', password: 'demo123' }, null).status).toBe(200)
  })

  it('keeps project counters and analytics consistent with task changes', () => {
    resetMockDb()
    const before = call('GET', '/analytics/summary').data as { totals: { done: number } }
    const created = call('POST', '/tasks', { projectId: 'p-web', title: 'Check contrast', status: 'todo', priority: 'low' })
    expect(created.status).toBe(201)
    const id = (created.data as { id: string }).id
    call('PATCH', `/tasks/${id}`, { status: 'done' })
    const after = call('GET', '/analytics/summary').data as { totals: { done: number } }
    expect(after.totals.done).toBe(before.totals.done + 1)
    const web = (call('GET', '/projects').data as Array<{ id: string; doneCount: number; taskCount: number }>).find((p) => p.id === 'p-web')
    expect(web).toBeDefined()
    expect(call('DELETE', `/tasks/${id}`).status).toBe(204)
  })

  it('validates input', () => {
    resetMockDb()
    expect(call('POST', '/tasks', { projectId: 'p-web', title: 'ab' }).status).toBe(422)
  })
})
