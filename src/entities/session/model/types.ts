export interface User {
  id: string
  name: string
  email: string
  jobTitle: string
  avatarColor: string
}

export interface AuthResponse {
  token: string
  user: User
}
