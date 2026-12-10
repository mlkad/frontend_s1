import type { HttpClient } from '@/shared/api'
import type { Project } from '../model/types'

export const projectApi = {
  list: (http: HttpClient) => http.get<Project[]>('/projects'),
}
