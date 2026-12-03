import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, TaskPriority } from '../../models/task/task';
import { TaskService } from '../../service/task/task.service';
import { CommentsList } from '../comments/comments-list/comments-list';

@Component({
  selector: 'app-task-details',
  imports: [DatePipe, FormsModule, CommentsList],
  templateUrl: './task-details.html',
  styleUrl: './task-details.css'
})
export class TaskDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private taskService = inject(TaskService);
  private cdr = inject(ChangeDetectorRef);

  taskId = '';
  task: Task | null = null;

  loading = true;
  errorMessage = '';

  updatingStatus = false;

  editing = false;
  saving = false;
  saveError = '';

  editTitle = '';
  editDescription = '';
  editPriority: TaskPriority = 'MEDIUM';
  editDueDate = '';

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id') ?? '';

    if (!this.taskId) {
      this.errorMessage = 'Task ID not found.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.loadTask();
  }

  loadTask(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.taskService.getTaskById(this.taskId).subscribe({
      next: (res) => {
        this.task = res.data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not load task';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getAssigneeName(): string {
    if (!this.task?.assigneeId) return 'Unassigned';
    if (typeof this.task.assigneeId === 'object') {
      return this.task.assigneeId.name || this.task.assigneeId.email || 'Assigned Member';
    }
    return 'Assigned Member';
  }

  getCreatorName(): string {
    if (!this.task?.createdBy) return 'Unknown';
    if (typeof this.task.createdBy === 'object') {
      return this.task.createdBy.name || this.task.createdBy.email || 'Creator';
    }
    return 'Creator';
  }

  toggleStatus(): void {
    if (!this.task) return;

    const nextStatus = this.task.status === 'DONE' ? 'NOT_DONE' : 'DONE';
    this.updatingStatus = true;
    this.cdr.detectChanges();

    this.taskService.changeStatus(this.task._id, nextStatus).subscribe({
      next: (res) => {
        this.task = res.data;
        this.updatingStatus = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not update status';
        this.updatingStatus = false;
        this.cdr.detectChanges();
      }
    });
  }

  startEdit(): void {
    if (!this.task) return;

    this.editTitle = this.task.title;
    this.editDescription = this.task.description ?? '';
    this.editPriority = this.task.priority;
    this.editDueDate = this.task.dueDate ? this.task.dueDate.slice(0, 10) : '';
    this.saveError = '';
    this.editing = true;
    this.cdr.detectChanges();
  }

  cancelEdit(): void {
    this.editing = false;
    this.cdr.detectChanges();
  }

  saveEdit(): void {
    if (!this.task || !this.editTitle.trim()) return;

    this.saving = true;
    this.saveError = '';
    this.cdr.detectChanges();

    this.taskService.updateTask(this.task._id, {
      title: this.editTitle.trim(),
      description: this.editDescription.trim() || undefined,
      priority: this.editPriority,
      dueDate: this.editDueDate || undefined,
    }).subscribe({
      next: (res) => {
        this.task = res.data;
        this.saving = false;
        this.editing = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.saveError = err?.error?.message || 'Could not save changes';
        this.saving = false;
        this.cdr.detectChanges();
      }
    });
  }

  deleteTask(): void {
    if (!this.task) return;

    const confirmed = confirm(`Delete "${this.task.title}"? This can't be undone.`);
    if (!confirmed) return;

    this.taskService.deleteTask(this.task._id).subscribe({
      next: () => {
        if (this.task?.projectId) {
          this.router.navigate(['/main/projects', this.task.projectId]);
        } else {
          this.router.navigate(['/main/tasks']);
        }
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not delete task';
        this.cdr.detectChanges();
      }
    });
  }

  goBack(): void {
    if (this.task?.projectId) {
      this.router.navigate(['/main/projects', this.task.projectId]);
    } else {
      this.router.navigate(['/main/tasks']);
    }
  }

}
