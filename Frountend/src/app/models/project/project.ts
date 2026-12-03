export interface ProjectItem {
  _id: string;
  name: string;
  description?: string;
  ownerId: string;
  createdAt?: string;
  updatedAt?: string;
}

export type Project = ProjectItem;

export interface ProjectResponse {
  success: boolean;
  message?: string;
  data: ProjectItem;
}

export interface ProjectsResponse {
  success: boolean;
  message?: string;
  data: ProjectItem[];
}
