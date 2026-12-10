export type { Project } from './model/types'
export {
  projectSlice,
  fetchProjects,
  selectAllProjects,
  selectProjectById,
  selectProjectsStatus,
} from './model/projectSlice'
export { useProjects } from './model/useProjects'
export { ProjectProgress, ProjectSwatch } from './ui/ProjectProgress'
