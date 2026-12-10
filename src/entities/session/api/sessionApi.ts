import type { HttpClient } from '@/shared/api'
import type { AuthResponse, User } from '../model/types'

export const sessionApi = {
  login: (http: HttpClient, body: { email: string; password: string }) => http.post<AuthResponse>('/auth/login', body),
  me: (http: HttpClient) => http.get<User>('/auth/me'),
  updateMe: (http: HttpClient, patch: Partial<Pick<User, 'name' | 'jobTitle' | 'avatarColor'>>) =>
    http.patch<User>('/users/me', patch),
}
