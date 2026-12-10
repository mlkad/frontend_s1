import { useMemo, useState } from 'react'
import { useDebounce } from '@/shared/lib/hooks'
import type { TaskFilter, TaskPriority } from '@/entities/task'

export function useTaskFilter() {
  const [query, setQuery] = useState('')
  const [priority, setPriority] = useState<TaskPriority | 'all'>('all')
  const debouncedQuery = useDebounce(query, 250)

  const filter = useMemo<TaskFilter>(() => ({ query: debouncedQuery, priority }), [debouncedQuery, priority])
  const active = debouncedQuery.trim() !== '' || priority !== 'all'

  return {
    query,
    priority,
    setQuery,
    setPriority,
    filter,
    active,
    reset: () => {
      setQuery('')
      setPriority('all')
    },
  }
}

export type TaskFilterState = ReturnType<typeof useTaskFilter>
