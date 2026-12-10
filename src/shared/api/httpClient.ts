export interface HttpClient {
  get<T>(url: string): Promise<T>
  post<T, B = unknown>(url: string, body?: B): Promise<T>
  patch<T, B = unknown>(url: string, body?: B): Promise<T>
  delete<T = void>(url: string): Promise<T>
}

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE'

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

export function toErrorMessage(error: unknown): string {
  if (error instanceof HttpError) return error.message
  if (error instanceof Error) return error.message
  return 'Unexpected error'
}
