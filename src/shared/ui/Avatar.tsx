import { cn } from '@/shared/lib/format'

export function Avatar({ name, color, size = 32 }: { name: string; color: string; size?: number }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <span className="avatar" title={name} style={{ background: color, width: size, height: size, fontSize: Math.round(size * 0.4) }}>
      {initials}
    </span>
  )
}

export function Count({ value, tone = 'neutral' }: { value: number; tone?: 'neutral' | 'accent' }) {
  return <span className={cn('count', tone === 'accent' && 'count--accent')}>{value > 99 ? '99+' : value}</span>
}
