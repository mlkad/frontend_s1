export const storage = {
  read<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? fallback : (JSON.parse(raw) as T)
    } catch {
      return fallback
    }
  },
  write<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch {
    }
  },
}

const TOKEN_KEY = 'taskflow.token'

export const tokenStorage = {
  get: (): string | null => storage.read<string | null>(TOKEN_KEY, null),
  set: (token: string): void => storage.write(TOKEN_KEY, token),
  clear: (): void => storage.remove(TOKEN_KEY),
}
