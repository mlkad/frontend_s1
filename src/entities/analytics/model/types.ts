import type { Task, TaskStatus } from '@/entities/task/@x/analytics'

export interface DailyCompletion {
  date: string
  completed: number
  created: number
}

export interface AnalyticsSummary {
  totals: {
    tasks: number
    done: number
    inProgress: number
    overdue: number
  }
  byStatus: Record<TaskStatus, number>
  lastSevenDays: DailyCompletion[]
  dueSoon: Task[]
}
