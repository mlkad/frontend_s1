import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useDocumentTitle } from '@/shared/lib/hooks'
import { AsyncView, PageHeader, Panel, Skeleton } from '@/shared/ui'
import { ProjectProgress, ProjectSwatch, useProjects } from '@/entities/project'
import './ProjectsPage.css'

export default function ProjectsPage() {
  useDocumentTitle('Projects')
  const { projects, status, error, reload } = useProjects()
  return (
    <>
      <PageHeader title="Projects" subtitle="Open a project to plan and move its tasks." />
      <Panel className="projects">
        <AsyncView
          status={status}
          error={error}
          hasData={projects.length > 0}
          onRetry={reload}
          skeleton={[0, 1, 2].map((i) => (
            <Skeleton key={i} height={64} style={{ marginBottom: 8 }} />
          ))}
        >
          <ul className="projects__list">
            {projects.map((p) => (
              <li key={p.id}>
                <Link to={`/projects/${p.id}`} className="projects__row">
                  <ProjectSwatch color={p.color} size={14} />
                  <span className="projects__text">
                    <span className="projects__name">{p.name}</span>
                    <span className="projects__desc">{p.description}</span>
                  </span>
                  <span className="projects__open tabular">{p.taskCount - p.doneCount} open</span>
                  <span className="projects__progress">
                    <ProjectProgress project={p} />
                  </span>
                  <ChevronRight size={18} className="projects__chev" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </AsyncView>
      </Panel>
    </>
  )
}
