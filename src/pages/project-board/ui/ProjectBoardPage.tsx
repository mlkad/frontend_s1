import { useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { useDocumentTitle } from '@/shared/lib/hooks'
import { EmptyState, PageHeader, Spinner } from '@/shared/ui'
import { ProjectProgress, ProjectSwatch, selectProjectById, useProjects } from '@/entities/project'
import { TaskBoard } from '@/widgets/task-board'

export default function ProjectBoardPage() {
  const { projectId = '' } = useParams()
  const { status } = useProjects()
  const project = useSelector((root: Parameters<typeof selectProjectById>[0]) => selectProjectById(root, projectId))
  useDocumentTitle(project?.name ?? 'Project')

  if (!project) {
    if (status === 'succeeded')
      return <EmptyState title="Project not found" hint="It may have been removed." action={<Link className="link" to="/projects">Back to projects</Link>} />
    return <Spinner label="Loading project" />
  }

  return (
    <>
      <PageHeader
        title={project.name}
        subtitle={
          <span className="board-sub">
            <ProjectSwatch color={project.color} />
            {project.description}
          </span>
        }
        actions={
          <div className="board-progress">
            <ProjectProgress project={project} />
          </div>
        }
      />
      <TaskBoard key={project.id} projectId={project.id} />
    </>
  )
}
