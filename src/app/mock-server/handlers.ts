import type { MockHandler, MockRequest, MockResponse } from '@/shared/api'
import { storage } from '@/shared/lib/storage'
import { createSeed, type Db, type DbTask, type DbUser } from './seed'

const DB_KEY = 'taskflow.db'
const DAY = 86_400_000

let db: Db = loadDb()

function loadDb(): Db {
  const stored = storage.read<Db | null>(DB_KEY, null)
  if (stored && stored.version === 1) return stored
  const fresh = createSeed()
  storage.write(DB_KEY, fresh)
  return fresh
}

const save = () => storage.write(DB_KEY, db)
const ok = (data?: unknown, status = 200): MockResponse => ({ status, data })
const fail = (status: number, message: string): MockResponse => ({ status, data: { message } })
const publicUser = ({ password: _password, ...user }: DbUser) => user
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

function currentUser(req: MockRequest): DbUser | null {
  const id = req.token?.replace('mock-token-', '')
  return db.users.find((u) => u.id === id) ?? null
}

function projectWithStats(projectId: string) {
  const project = db.projects.find((p) => p.id === projectId)
  if (!project) return null
  const tasks = db.tasks.filter((t) => t.projectId === projectId)
  return { ...project, taskCount: tasks.length, doneCount: tasks.filter((t) => t.status === 'done').length }
}

function analytics() {
  const now = Date.now()
  const open = db.tasks.filter((t) => t.status !== 'done')
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now - (6 - i) * DAY)
    d.setHours(0, 0, 0, 0)
    const start = d.getTime()
    const end = start + DAY
    const inDay = (iso: string | null) => !!iso && new Date(iso).getTime() >= start && new Date(iso).getTime() < end
    return {
      date: d.toISOString(),
      completed: db.tasks.filter((t) => inDay(t.completedAt)).length,
      created: db.tasks.filter((t) => inDay(t.createdAt)).length,
    }
  })
  return {
    totals: {
      tasks: db.tasks.length,
      done: db.tasks.filter((t) => t.status === 'done').length,
      inProgress: db.tasks.filter((t) => t.status === 'in_progress').length,
      overdue: open.filter((t) => t.dueDate && new Date(t.dueDate).getTime() < now).length,
    },
    byStatus: {
      todo: db.tasks.filter((t) => t.status === 'todo').length,
      in_progress: db.tasks.filter((t) => t.status === 'in_progress').length,
      done: db.tasks.filter((t) => t.status === 'done').length,
    },
    lastSevenDays: days,
    dueSoon: open
      .filter((t) => t.dueDate)
      .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
      .slice(0, 6),
  }
}

type Route = [method: MockRequest['method'], pattern: RegExp, handle: (req: MockRequest, params: string[], user: DbUser) => MockResponse]

const routes: Route[] = [
  ['GET', /^\/auth\/me$/, (_req, _p, user) => ok(publicUser(user))],
  [
    'PATCH',
    /^\/users\/me$/,
    (req, _p, user) => {
      const patch = req.body as Partial<DbUser>
      if (patch.name !== undefined && patch.name.trim().length < 2) return fail(422, 'Name must be at least 2 characters')
      Object.assign(user, { name: patch.name ?? user.name, jobTitle: patch.jobTitle ?? user.jobTitle, avatarColor: patch.avatarColor ?? user.avatarColor })
      save()
      return ok(publicUser(user))
    },
  ],
  ['GET', /^\/projects$/, () => ok(db.projects.map((p) => projectWithStats(p.id)))],
  [
    'GET',
    /^\/projects\/([\w-]+)\/tasks$/,
    (_req, [projectId]) => (db.projects.some((p) => p.id === projectId) ? ok(db.tasks.filter((t) => t.projectId === projectId)) : fail(404, 'Project not found')),
  ],
  [
    'POST',
    /^\/tasks$/,
    (req, _p, user) => {
      const body = req.body as Partial<DbTask>
      if (!body.title || body.title.trim().length < 3) return fail(422, 'Title must be at least 3 characters')
      if (!db.projects.some((p) => p.id === body.projectId)) return fail(404, 'Project not found')
      const status = body.status ?? 'todo'
      const now = new Date().toISOString()
      const task: DbTask = {
        id: uid('t'),
        projectId: body.projectId as string,
        title: body.title.trim(),
        description: body.description ?? '',
        status,
        priority: body.priority ?? 'medium',
        dueDate: body.dueDate ?? null,
        assignee: { name: user.name, color: user.avatarColor },
        createdAt: now,
        completedAt: status === 'done' ? now : null,
      }
      db.tasks.push(task)
      save()
      return ok(task, 201)
    },
  ],
  [
    'PATCH',
    /^\/tasks\/([\w-]+)$/,
    (req, [id]) => {
      const task = db.tasks.find((t) => t.id === id)
      if (!task) return fail(404, 'Task not found')
      const patch = req.body as Partial<DbTask>
      if (patch.status && patch.status !== task.status) {
        task.completedAt = patch.status === 'done' ? new Date().toISOString() : null
      }
      Object.assign(task, { ...patch, id: task.id, projectId: task.projectId, completedAt: task.completedAt })
      save()
      return ok(task)
    },
  ],
  [
    'DELETE',
    /^\/tasks\/([\w-]+)$/,
    (_req, [id]) => {
      const before = db.tasks.length
      db.tasks = db.tasks.filter((t) => t.id !== id)
      if (db.tasks.length === before) return fail(404, 'Task not found')
      save()
      return ok(undefined, 204)
    },
  ],
  ['GET', /^\/analytics\/summary$/, () => ok(analytics())],
  ['GET', /^\/notifications$/, () => ok(db.notifications)],
  [
    'PATCH',
    /^\/notifications\/([\w-]+)$/,
    (_req, [id]) => {
      const item = db.notifications.find((n) => n.id === id)
      if (!item) return fail(404, 'Notification not found')
      item.read = true
      save()
      return ok(item)
    },
  ],
  [
    'POST',
    /^\/notifications\/read-all$/,
    () => {
      db.notifications.forEach((n) => (n.read = true))
      save()
      return ok(undefined, 204)
    },
  ],
]

export const mockHandler: MockHandler = (req) => {
  if (req.method === 'POST' && req.path === '/auth/login') {
    const { email, password } = (req.body ?? {}) as { email?: string; password?: string }
    const user = db.users.find((u) => u.email.toLowerCase() === email?.toLowerCase())
    if (!user || user.password !== password) return fail(401, 'Email or password is incorrect')
    return ok({ token: `mock-token-${user.id}`, user: publicUser(user) })
  }

  const user = currentUser(req)
  if (!user) return fail(401, 'Your session has expired. Sign in again.')

  for (const [method, pattern, handle] of routes) {
    if (method !== req.method) continue
    const match = pattern.exec(req.path)
    if (match) return handle(req, match.slice(1), user)
  }
  return fail(404, `No route for ${req.method} ${req.path}`)
}

export function resetMockDb(): void {
  db = createSeed()
  save()
}
