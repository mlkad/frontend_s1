import { HttpError, type HttpClient, type HttpMethod } from './httpClient'

interface FetchClientOptions {
  baseUrl: string
  getToken: () => string | null
}

export function createFetchHttpClient({ baseUrl, getToken }: FetchClientOptions): HttpClient {
  async function request<T>(method: HttpMethod, url: string, body?: unknown): Promise<T> {
    const token = getToken()
    const response = await fetch(`${baseUrl}${url}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { message?: string } | null
      throw new HttpError(response.status, payload?.message ?? response.statusText)
    }
    if (response.status === 204) return undefined as T
    return (await response.json()) as T
  }

  return {
    get: (url) => request('GET', url),
    post: (url, body) => request('POST', url, body),
    patch: (url, body) => request('PATCH', url, body),
    delete: (url) => request('DELETE', url),
  }
}
