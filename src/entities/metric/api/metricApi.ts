import type { HttpClient } from '@/shared/api'
import type { AnalyticsSummary } from '../model/types'

export const analyticsApi = {
  summary: (http: HttpClient) => http.get<AnalyticsSummary>('/analytics/summary'),
}
