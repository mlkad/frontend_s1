import { HttpError, type HttpClient, type HttpMethod } from './httpClient'
import { networkSimulation } from './networkSimulation'

export interface MockRequest {
  method: HttpMethod
  path: string
  body: unknown
  token: string | null
}

export interface MockResponse {
  status: number
  data?: unknown
}

export type MockHandler = (request: MockRequest) => MockResponse

interface MockClientOptions {
  handler: MockHandler
  getToken: () => string | null
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function createMockHttpClient({ handler, getToken }: MockClientOptions): HttpClient {
  async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
    const { latencyMs, failureRate } = networkSimulation.get()
    await sleep(latencyMs * (0.6 + Math.random() * 0.8))

    if (Math.random() < failureRate) {
      throw new HttpError(503, 'The server is temporarily unavailable (simulated). Try again in a moment.')
    }

    const response = handler({
      method,
      path,
      body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)),
      token: getToken(),
    })

    if (response.status >= 400) {
      const message = (response.data as { message?: string } | undefined)?.message ?? 'Request failed'
      throw new HttpError(response.status, message)
    }
    return (response.data === undefined ? undefined : JSON.parse(JSON.stringify(response.data))) as T
  }

  return {
    get: (url) => request('GET', url),
    post: (url, body) => request('POST', url, body),
    patch: (url, body) => request('PATCH', url, body),
    delete: (url) => request('DELETE', url),
  }
}
