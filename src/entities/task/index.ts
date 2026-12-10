export type { Task, TaskStatus, TaskPriority, NewTask, TaskPatch, Assignee } from './model/types'
export { TASK_STATUSES, STATUS_LABEL, PRIORITY_LABEL } from './config/statuses'
export { taskApi } from './api/taskApi'
export {
  taskSlice,
  fetchProjectTasks,
  taskUpserted,
  taskRemoved,
  taskStatusSet,
  selectAllTasks,
  selectTaskById,
  selectProjectTasksState,
  makeSelectBoard,
  type TaskFilter,
  type TaskRootState,
} from './model/taskSlice'
export { useProjectTasks } from './model/useProjectTasks'
export { TaskCard, PriorityMark } from './ui/TaskCard'
