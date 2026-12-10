import './ProjectProgress.css'
import type { Project } from '../model/types'

export function ProjectProgress({ project, showLabel = true }: { project: Project; showLabel?: boolean }) {
  const pct = project.taskCount === 0 ? 0 : Math.round((project.doneCount / project.taskCount) * 100)
  return (
    <div className="progress" aria-label={`${pct}% complete`}>
      <div className="progress__track">
        <div className="progress__fill" style={{ width: `${pct}%`, background: project.color }} />
      </div>
      {showLabel && (
        <span className="progress__label tabular">
          {project.doneCount}/{project.taskCount}
        </span>
      )}
    </div>
  )
}

export function ProjectSwatch({ color, size = 10 }: { color: string; size?: number }) {
  return <span className="project-swatch" style={{ background: color, width: size, height: size }} aria-hidden />
}
