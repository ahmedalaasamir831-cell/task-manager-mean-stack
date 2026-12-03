export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type TaskStatus = 'NOT_DONE' | 'DONE';

export interface TaskItem {
  _id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: string | null;
  status: TaskStatus;
  createdBy: string | { _id: string; name: string; email: string };
  assigneeId?: string | { _id: string; name: string; email: string } | null;
  projectId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type Task = TaskItem;

export interface TaskResponse {
  success: boolean;
  message?: string;
  data: TaskItem | TaskItem[];
}
