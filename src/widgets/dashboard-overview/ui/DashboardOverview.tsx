import { Link } from 'react-router-dom'
import { formatDate, isOverdue, relativeTime } from '@/shared/lib/format'
import { AsyncView, EmptyState, Panel, Skeleton } from '@/shared/ui'
import { useAnalytics, type AnalyticsSummary } from '@/entities/analytics'
import { ProjectProgress, ProjectSwatch, useProjects, type Project } from '@/entities/project'
import { PriorityMark } from '@/entities/task'
import { WeekChart } from './WeekChart'
import './DashboardOverview.css'

export function DashboardOverview() {
  const { summary, status, error, updatedAt, stale, reload } = useAnalytics()
  const { projects } = useProjects()

  return (
    <AsyncView status={status} error={error} hasData={summary !== null} onRetry={reload} skeleton={<OverviewSkeleton />}>
      {summary && (
        <div className="overview">
          <Headline summary={summary} />
          <div className="overview__grid">
            <Panel
              className="overview__week"
              title="Last 7 days"
              hint="Tasks created and completed per day"
              actions={
                <span className="overview__updated muted" aria-live="polite">
                  {status === 'loading' || stale ? 'Updating…' : updatedAt ? `Updated ${relativeTime(updatedAt)}` : null}
                </span>
              }
            >
              <WeekChart days={summary.lastSevenDays} />
            </Panel>
            <Panel title="Where work stands" hint={`${summary.totals.tasks} tasks across all projects`}>
              <StatusBreakdown summary={summary} />
            </Panel>
            <Panel title="Due soon" hint="Open tasks with the nearest deadlines">
              <DueSoon summary={summary} projects={projects} />
            </Panel>
            <Panel title="Projects" actions={<Link className="link" to="/projects">All projects</Link>}>
              <ul className="progress-list">
                {projects.map((p) => (
                  <li key={p.id}>
                    <Link to={`/projects/${p.id}`} className="progress-list__row">
                      <span className="progress-list__name">
                        <ProjectSwatch color={p.color} /> {p.name}
                      </span>
                      <ProjectProgress project={p} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      )}
    </AsyncView>
  )
}

function Headline({ summary }: { summary: AnalyticsSummary }) {
  const open = summary.totals.tasks - summary.totals.done
  const doneThisWeek = summary.lastSevenDays.reduce((sum, d) => sum + d.completed, 0)
  return (
    <p className="headline">
      <span className="headline__num tabular">{open}</span> open tasks,{' '}
      <span className="headline__num headline__num--progress tabular">{summary.totals.inProgress}</span> in progress
      {summary.totals.overdue > 0 && (
        <>
          , <span className="headline__num headline__num--danger tabular">{summary.totals.overdue}</span> overdue
        </>
      )}
      . <span className="headline__num headline__num--done tabular">{doneThisWeek}</span> finished this week.
    </p>
  )
}

function StatusBreakdown({ summary }: { summary: AnalyticsSummary }) {
  const rows = [
    { key: 'todo', label: 'To do', value: summary.byStatus.todo },
    { key: 'in_progress', label: 'In progress', value: summary.byStatus.in_progress },
    { key: 'done', label: 'Done', value: summary.byStatus.done },
  ] as const
  const total = Math.max(1, summary.totals.tasks)
  return (
    <div className="breakdown">
      <div className="breakdown__bar" role="img" aria-label={rows.map((r) => `${r.label}: ${r.value}`).join(', ')}>
        {rows.map((r) => (
          <span key={r.key} className={`breakdown__seg breakdown__seg--${r.key}`} style={{ flexGrow: r.value }} />
        ))}
      </div>
      <dl className="breakdown__legend">
        {rows.map((r) => (
          <div key={r.key}>
            <dt>
              <span className={`dot dot--${r.key}`} aria-hidden /> {r.label}
            </dt>
            <dd className="tabular">
              {r.value}
              <span className="muted"> · {Math.round((r.value / total) * 100)}%</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function DueSoon({ summary, projects }: { summary: AnalyticsSummary; projects: Project[] }) {
  if (summary.dueSoon.length === 0) {
    return <EmptyState title="No deadlines coming up" hint="Tasks with a due date will show here." />
  }
  const byId = new Map(projects.map((p) => [p.id, p]))
  return (
    <ul className="due-list">
      {summary.dueSoon.map((task) => {
        const project = byId.get(task.projectId)
        const overdue = isOverdue(task.dueDate, false)
        return (
          <li key={task.id}>
            <Link to={`/projects/${task.projectId}`} className="due-list__row">
              <span className="due-list__main">
                <span className="due-list__title">{task.title}</span>
                <span className="due-list__project">
                  {project && <ProjectSwatch color={project.color} size={8} />} {project?.name}
                </span>
              </span>
              <PriorityMark priority={task.priority} />
              <span className={overdue ? 'due-list__date is-overdue' : 'due-list__date'}>
                {task.dueDate && (overdue ? `Overdue, ${formatDate(task.dueDate)}` : formatDate(task.dueDate))}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function OverviewSkeleton() {
  return (
    <div className="overview" aria-busy>
      <Skeleton height={40} width="70%" />
      <div className="overview__grid">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="panel">
            <Skeleton height={18} width="35%" />
            <Skeleton height={180} style={{ marginTop: 16 }} />
          </div>
        ))}
      </div>
    </div>
  )
}

