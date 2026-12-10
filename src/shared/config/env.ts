export type ApiMode = 'mock' | 'rest'

export const env = {
  apiMode: (import.meta.env.VITE_API_MODE as ApiMode | undefined) ?? 'mock',
  apiBaseUrl: (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8080/api',
} as const
