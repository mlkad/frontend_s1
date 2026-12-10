import './TaskFilterBar.css'
import { Search, X } from 'lucide-react'
import { IconButton, Segmented } from '@/shared/ui'
import type { TaskPriority } from '@/entities/task'
import type { TaskFilterState } from '../model/useTaskFilter'

const OPTIONS: ReadonlyArray<{ value: TaskPriority | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
]

export function TaskFilterBar({ state }: { state: TaskFilterState }) {
  return (
    <div className="filter-bar">
      <div className="search">
        <Search size={16} className="search__icon" aria-hidden />
        <input
          className="input search__input"
          type="search"
          value={state.query}
          placeholder="Search tasks"
          aria-label="Search tasks"
          onChange={(e) => state.setQuery(e.target.value)}
        />
      </div>
      <Segmented label="Filter by priority" value={state.priority} options={OPTIONS} onChange={state.setPriority} />
      {state.active && (
        <IconButton label="Clear filters" onClick={state.reset}>
          <X size={16} />
        </IconButton>
      )}
    </div>
  )
}
