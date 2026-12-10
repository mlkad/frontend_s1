export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function relativeTime(iso: string, now: number = Date.now()): string {
  const diff = Math.round((now - new Date(iso).getTime()) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`
  return `${Math.floor(diff / 86400)} d ago`
}

export function isOverdue(dueDate: string | null, done: boolean, now: number = Date.now()): boolean {
  if (!dueDate || done) return false
  return new Date(dueDate).getTime() < now
}

export function formatDueDate(iso: string, now: Date = new Date()): string {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const diff = Math.round((day(new Date(iso)) - day(now)) / 86_400_000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  return formatDate(iso)
}

export function describeDue(iso: string, overdue: boolean, now: Date = new Date()): string {
  const label = formatDueDate(iso, now)
  if (!overdue) return label
  return ['Today', 'Yesterday'].includes(label) ? `Was due ${label.toLowerCase()}` : `Was due on ${label}`
}
