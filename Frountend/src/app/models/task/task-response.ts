import { TaskItem } from "./task";

export interface TaskResponse {
    success: boolean;
    message?: string;
    data: TaskItem;
}

export interface TasksResponse {
    success: boolean;
    data: TaskItem[];
}

export interface DeleteTaskResponse {
    success: boolean;
    message: string;
}
