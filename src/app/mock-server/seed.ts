export interface DbUser {
  id: string
  name: string
  email: string
  password: string
  jobTitle: string
  avatarColor: string
}

export interface DbProject {
  id: string
  name: string
  description: string
  color: string
}

export interface DbTask {
  id: string
  projectId: string
  title: string
  description: string
  status: 'todo' | 'in_progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  dueDate: string | null
  assignee: { name: string; color: string } | null
  createdAt: string
  completedAt: string | null
}

export interface DbNotification {
  id: string
  kind: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  read: boolean
  createdAt: string
  link?: string
}

export interface Db {
  version: number
  users: DbUser[]
  projects: DbProject[]
  tasks: DbTask[]
  notifications: DbNotification[]
}

const DAY = 86_400_000
const at = (offsetDays: number, hour = 12) => {
  const d = new Date(Date.now() + offsetDays * DAY)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

const PEOPLE = {
  malika: { name: 'Malika Dusmagambetova', color: '#2c44d4' },
  arman: { name: 'Arman Seitkali', color: '#0f8b8d' },
  dana: { name: 'Dana Ospanova', color: '#c98400' },
  timur: { name: 'Timur Akhmetov', color: '#8a4fd3' },
}

type Seed = [string, string, DbTask['status'], DbTask['priority'], number | null, keyof typeof PEOPLE | null, number, number | null]

const TASKS: Record<string, Seed[]> = {
  'p-web': [
    ['Audit current navigation', 'List every page and how users reach it.', 'done', 'medium', -6, 'malika', -12, -5],
    ['Wireframe the new dashboard', 'Low-fidelity layouts for desktop and tablet.', 'done', 'high', -3, 'dana', -10, -2],
    ['Write copy for the pricing page', 'Plain language, no jargon, three plans.', 'in_progress', 'medium', 2, 'arman', -6, null],
    ['Build responsive header', 'Collapse to a drawer below 860px.', 'in_progress', 'high', 1, 'malika', -4, null],
    ['Accessibility pass on forms', 'Labels, focus order, error messages.', 'todo', 'high', -1, 'timur', -5, null],
    ['Prepare usability test script', '', 'todo', 'low', 6, 'dana', -2, null],
    ['Set up analytics events', 'Track sign-ups and plan changes.', 'todo', 'medium', 9, null, -1, null],
  ],
  'p-mobile': [
    ['Offline mode for task list', 'Cache the last synced state locally.', 'in_progress', 'high', 3, 'timur', -8, null],
    ['Push notification settings', 'Per-project mute and quiet hours.', 'todo', 'medium', 5, 'arman', -3, null],
    ['Fix login on Android 12', 'Keyboard covers the password field.', 'done', 'high', -2, 'malika', -7, -1],
    ['Dark theme for widgets', '', 'done', 'low', null, 'dana', -9, -4],
    ['App Store screenshots', 'Six screens, light and dark.', 'todo', 'low', 12, null, -1, null],
    ['Crash on rotating the board', 'Reproduce on iPad mini.', 'done', 'medium', -4, 'timur', -6, -3],
  ],
  'p-api': [
    ['Rate limiting for public API', '100 requests per minute per token.', 'in_progress', 'high', 0, 'malika', -5, null],
    ['Paginate the tasks endpoint', 'Cursor-based, 50 items per page.', 'done', 'medium', -1, 'arman', -9, 0],
    ['Document webhooks', 'Payload examples for every event.', 'todo', 'medium', 4, 'dana', -2, null],
    ['Move sessions to Redis', '', 'todo', 'high', 8, 'timur', -1, null],
    ['Health check endpoint', '', 'done', 'low', -5, 'arman', -11, -6],
  ],
  'p-launch': [
    ['Pick launch date', 'Agree with sales and support.', 'done', 'high', -2, 'dana', -8, -2],
    ['Draft announcement post', '', 'in_progress', 'medium', 3, 'arman', -3, null],
    ['Brief support team', 'FAQ and known issues.', 'todo', 'medium', 7, 'malika', -1, null],
    ['Plan launch webinar', '', 'todo', 'low', 14, null, 0, null],
  ],
}

export function createSeed(): Db {
  const tasks: DbTask[] = []
  let n = 1
  for (const [projectId, list] of Object.entries(TASKS)) {
    for (const [title, description, status, priority, due, person, created, completed] of list) {
      tasks.push({
        id: `t-${n++}`,
        projectId,
        title,
        description,
        status,
        priority,
        dueDate: due === null ? null : at(due, 18),
        assignee: person ? PEOPLE[person] : null,
        createdAt: at(created, 10),
        completedAt: completed === null ? null : at(completed, 15),
      })
    }
  }

  return {
    version: 1,
    users: [
      {
        id: 'u-1',
        name: 'Malika Dusmagambetova',
        email: 'demo@taskflow.dev',
        password: 'demo123',
        jobTitle: 'Frontend engineer',
        avatarColor: '#2c44d4',
      },
    ],
    projects: [
      { id: 'p-web', name: 'Website redesign', description: 'New navigation, dashboard and pricing pages.', color: '#2c44d4' },
      { id: 'p-mobile', name: 'Mobile app 2.0', description: 'Offline mode and a faster board on iOS and Android.', color: '#0f8b8d' },
      { id: 'p-api', name: 'Public API', description: 'Stable, documented endpoints for integrations.', color: '#8a4fd3' },
      { id: 'p-launch', name: 'Spring launch', description: 'Everything needed to announce the release.', color: '#c98400' },
    ],
    tasks,
    notifications: [
      {
        id: 'srv-1',
        kind: 'warning',
        title: 'Task is overdue',
        message: 'Accessibility pass on forms was due yesterday.',
        read: false,
        createdAt: at(0, 9),
        link: '/projects/p-web',
      },
      {
        id: 'srv-2',
        kind: 'info',
        title: 'Dana assigned you a task',
        message: 'Brief support team in Spring launch.',
        read: false,
        createdAt: at(0, 8),
        link: '/projects/p-launch',
      },
      {
        id: 'srv-3',
        kind: 'success',
        title: 'Arman completed a task',
        message: 'Paginate the tasks endpoint in Public API.',
        read: true,
        createdAt: at(-1, 16),
        link: '/projects/p-api',
      },
      {
        id: 'srv-4',
        kind: 'info',
        title: 'New comment',
        message: 'Timur replied in Offline mode for task list.',
        read: true,
        createdAt: at(-2, 11),
        link: '/projects/p-mobile',
      },
    ],
  }
}
