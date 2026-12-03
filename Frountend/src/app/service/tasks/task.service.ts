import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Task } from '../../models/tasks/task';

export interface TasksResponse {
  success: boolean;
  data: Task[];
}

export interface TaskResponse {
  success: boolean;
  message?: string;
  data: Task;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private apiUrl = 'http://localhost:5000/api/tasks';

  constructor(private http: HttpClient) {}

  getTasks(projectId?: string): Observable<TasksResponse> {

    let url = this.apiUrl;

    if (projectId) {
      url += `?projectId=${projectId}`;
    }

    return this.http.get<TasksResponse>(url);
  }

  createTask(data: {
    title: string;
    description?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    dueDate?: string;
    assigneeId?: string | null;
    projectId?: string | null;
  }): Observable<TaskResponse> {

    return this.http.post<TaskResponse>(
      this.apiUrl,
      data
    );
  }

  updateTask(
    id: string,
    data: Partial<Task>
  ): Observable<TaskResponse> {

    return this.http.put<TaskResponse>(
      `${this.apiUrl}/${id}`,
      data
    );
  }

  deleteTask(id: string): Observable<TaskResponse> {

    return this.http.delete<TaskResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  changeTaskStatus(
    id: string,
    status: 'NOT_DONE' | 'DONE'
  ): Observable<TaskResponse> {

    return this.http.patch<TaskResponse>(
      `${this.apiUrl}/${id}/status`,
      { status }
    );
  }
}