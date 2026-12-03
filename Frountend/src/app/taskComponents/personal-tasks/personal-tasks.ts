import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskItem, TaskPriority, TaskStatus } from '../../models/task/task';
import { TaskService } from '../../service/task/task.service';
import { Card } from '../../sharedComponents/card/card';
import { Badge } from '../../sharedComponents/badge/badge';
import { Button } from '../../sharedComponents/button/button';

@Component({
  selector: 'app-personal-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, Card, Badge, Button],
  templateUrl: './personal-tasks.html',
  styleUrl: './personal-tasks.css',
})
export class PersonalTasks implements OnInit {
  private taskService = inject(TaskService);
  private router      = inject(Router);

  // ── State ──────────────────────────────────────────────────────────────────
  tasks = signal<TaskItem[]>([]);
  loading = signal(true);
  errorMessage = signal('');

  // Filters
  filterStatus = signal<string>('ALL');
  filterPriority = signal<string>('ALL');

  // Create Modal
  showCreateModal = signal(false);
  creating = signal(false);
  createError = signal('');

  newTitle = '';
  newDescription = '';
  newPriority: TaskPriority = 'MEDIUM';
  newDueDate = '';

  // ── Computed ───────────────────────────────────────────────────────────────
  filteredTasks = computed(() => {
    return this.tasks().filter((t) => {
      // Filter out project tasks (only personal tasks: projectId null/undefined)
      if (t.projectId) return false;

      const matchesStatus =
        this.filterStatus() === 'ALL' || t.status === this.filterStatus();
      const matchesPriority =
        this.filterPriority() === 'ALL' || t.priority === this.filterPriority();

      return matchesStatus && matchesPriority;
    });
  });

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.taskService.getTasks().subscribe({
      next: (res) => {
        if (res.success && Array.isArray(res.data)) {
          this.tasks.set(res.data);
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.message || 'Could not load personal tasks.');
        this.loading.set(false);
      },
    });
  }

  // ── Handlers ───────────────────────────────────────────────────────────────
  openCreateModal(): void {
    this.createError.set('');
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
    this.resetCreateForm();
  }

  resetCreateForm(): void {
    this.newTitle = '';
    this.newDescription = '';
    this.newPriority = 'MEDIUM';
    this.newDueDate = '';
    this.createError.set('');
  }

  submitCreate(): void {
    if (!this.newTitle.trim()) {
      this.createError.set('Title is required.');
      return;
    }

    this.creating.set(true);
    this.createError.set('');

    this.taskService
      .createTask({
        title: this.newTitle.trim(),
        description: this.newDescription.trim() || undefined,
        priority: this.newPriority,
        dueDate: this.newDueDate || undefined,
        projectId: null,
      })
      .subscribe({
        next: (res) => {
          if (res.data) {
            this.tasks.update((list) => [res.data, ...list]);
          }
          this.creating.set(false);
          this.closeCreateModal();
        },
        error: (err) => {
          this.createError.set(err?.error?.message || 'Could not create task.');
          this.creating.set(false);
        },
      });
  }

  toggleStatus(task: TaskItem, event: Event): void {
    event.stopPropagation();
    const nextStatus: TaskStatus = task.status === 'DONE' ? 'NOT_DONE' : 'DONE';

    this.taskService.changeStatus(task._id, nextStatus).subscribe({
      next: (res) => {
        this.tasks.update((list) =>
          list.map((t) => (t._id === task._id ? res.data : t))
        );
      },
      error: (err) => {
        alert(err?.error?.message || 'Could not update status.');
      },
    });
  }

  deleteTask(task: TaskItem, event: Event): void {
    event.stopPropagation();
    if (!confirm(`Are you sure you want to delete "${task.title}"?`)) return;

    this.taskService.deleteTask(task._id).subscribe({
      next: () => {
        this.tasks.update((list) => list.filter((t) => t._id !== task._id));
      },
      error: (err) => {
        alert(err?.error?.message || 'Could not delete task.');
      },
    });
  }

  openTaskDetails(taskId: string): void {
    this.router.navigate(['/main/tasks', taskId]);
  }

  priorityVariant(p: TaskPriority): 'error' | 'warning' | 'default' {
    return p === 'HIGH' ? 'error' : p === 'MEDIUM' ? 'warning' : 'default';
  }

  formatDate(d?: string | null): string {
    if (!d) return 'No due date';
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
