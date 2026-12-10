import type { HttpClient } from '@/shared/api'

export interface ThunkExtra {
  http: HttpClient
}

export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface AsyncState {
  status: RequestStatus
  error: string | null
}

export const initialAsyncState: AsyncState = { status: 'idle', error: null }
