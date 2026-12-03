import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TaskItem, TaskResponse } from '../../models/task/task';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5000/api/tasks';

  getTasks(filters?: { projectId?: string; status?: string; priority?: string }): Observable<{ success: boolean; data: TaskItem[] }> {
    let params: any = {};
    if (filters?.projectId) params.projectId = filters.projectId;
    if (filters?.status) params.status = filters.status;
    if (filters?.priority) params.priority = filters.priority;
    return this.http.get<{ success: boolean; data: TaskItem[] }>(this.baseUrl, { params });
  }

  getTaskById(id: string): Observable<{ success: boolean; data: TaskItem }> {
    return this.http.get<{ success: boolean; data: TaskItem }>(`${this.baseUrl}/${id}`);
  }

  createTask(data: Partial<TaskItem>): Observable<{ success: boolean; message: string; data: TaskItem }> {
    return this.http.post<{ success: boolean; message: string; data: TaskItem }>(this.baseUrl, data);
  }

  updateTask(id: string, data: Partial<TaskItem>): Observable<{ success: boolean; message: string; data: TaskItem }> {
    return this.http.put<{ success: boolean; message: string; data: TaskItem }>(`${this.baseUrl}/${id}`, data);
  }

  changeStatus(id: string, status: 'NOT_DONE' | 'DONE'): Observable<{ success: boolean; message: string; data: TaskItem }> {
    return this.http.patch<{ success: boolean; message: string; data: TaskItem }>(`${this.baseUrl}/${id}/status`, { status });
  }

  deleteTask(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
