import { createFetchHttpClient, createMockHttpClient, type HttpClient } from '@/shared/api'
import { env } from '@/shared/config'
import { tokenStorage } from '@/shared/lib/storage'
import type { ThunkExtra } from '@/shared/lib/store'
import { mockHandler } from '../mock-server/handlers'

export function createHttpClient(): HttpClient {
  if (env.apiMode === 'rest') return createFetchHttpClient({ baseUrl: env.apiBaseUrl, getToken: tokenStorage.get })
  return createMockHttpClient({ handler: mockHandler, getToken: tokenStorage.get })
}

export function createServices(http: HttpClient = createHttpClient()): ThunkExtra {
  return { http }
}
