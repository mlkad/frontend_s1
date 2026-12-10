import type { HttpClient } from '@/shared/api'
import type { NewTask, Task, TaskPatch } from '../model/types'

export const taskApi = {
  listByProject: (http: HttpClient, projectId: string) => http.get<Task[]>(`/projects/${projectId}/tasks`),
  create: (http: HttpClient, body: NewTask) => http.post<Task>('/tasks', body),
  update: (http: HttpClient, id: string, patch: TaskPatch) => http.patch<Task>(`/tasks/${id}`, patch),
  remove: (http: HttpClient, id: string) => http.delete(`/tasks/${id}`),
}
