import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../service/user/user.service';
import { TaskService } from '../../service/task/task.service';
import { ProjectService } from '../../service/project/project.service';
import { User } from '../../models/user/user';
import { TaskItem, TaskPriority, TaskStatus } from '../../models/task/task';
import { ProjectItem } from '../../models/project/project';
import { Card } from '../../sharedComponents/card/card';
import { Badge } from '../../sharedComponents/badge/badge';
import { Button } from '../../sharedComponents/button/button';
import { Avatar } from '../../sharedComponents/avatar/avatar';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, Card, Badge, Button, Avatar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private userService    = inject(UserService);
  private taskService    = inject(TaskService);
  private projectService = inject(ProjectService);
  private router         = inject(Router);

  // ── State ──────────────────────────────────────────────────────────────────
  user         = computed(() => this.userService.user());
  loadingUser  = signal(true);
  loadingTasks = signal(true);
  loadingProjs = signal(true);

  tasks    = signal<TaskItem[]>([]);
  projects = signal<ProjectItem[]>([]);

  // ── Computed ───────────────────────────────────────────────────────────────
  loading = computed(() => this.loadingUser() || this.loadingTasks() || this.loadingProjs());

  greeting = computed(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  });

  initials = computed(() => {
    const u = this.user();
    if (!u?.name) return '??';
    return u.name.split(' ').slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('');
  });

  // Filter out project tasks — Dashboard tasks section is dedicated to Personal Tasks
  personalTasks = computed(() => this.tasks().filter(t => !t.projectId));

  totalTasks     = computed(() => this.personalTasks().length);
  completedTasks = computed(() => this.personalTasks().filter(t => t.status === 'DONE').length);
  pendingTasks   = computed(() => this.personalTasks().filter(t => t.status === 'NOT_DONE').length);
  urgentTasks    = computed(() => this.personalTasks().filter(t => t.priority === 'HIGH' && t.status === 'NOT_DONE'));

  recentTasks = computed(() =>
    this.personalTasks()
      .filter(t => t.status === 'NOT_DONE')
      .sort((a, b) => {
        const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
        return (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1);
      })
      .slice(0, 5)
  );

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.loadUserData();
    this.loadTasks();
    this.loadProjects();
  }

  private loadUserData(): void {
    this.loadingUser.set(true);
    this.userService.getProfile().subscribe({
      next: () => {
        this.loadingUser.set(false);
      },
      error: () => this.loadingUser.set(false),
    });
  }

  private loadTasks(): void {
    this.loadingTasks.set(true);
    this.taskService.getTasks().subscribe({
      next: res => {
        if (res.success && Array.isArray(res.data)) {
          this.tasks.set(res.data);
        }
        this.loadingTasks.set(false);
      },
      error: () => this.loadingTasks.set(false),
    });
  }

  private loadProjects(): void {
    this.loadingProjs.set(true);
    this.projectService.getProjects().subscribe({
      next: res => {
        if (res.success && Array.isArray(res.data)) {
          this.projects.set(res.data);
        }
        this.loadingProjs.set(false);
      },
      error: () => this.loadingProjs.set(false),
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  priorityVariant(p: TaskPriority): 'error' | 'warning' | 'default' {
    return p === 'HIGH' ? 'error' : p === 'MEDIUM' ? 'warning' : 'default';
  }

  statusVariant(s: TaskStatus): 'success' | 'primary' | 'default' {
    return s === 'DONE' ? 'success' : 'primary';
  }

  statusLabel(s: TaskStatus): string {
    return s === 'DONE' ? 'Done' : 'Pending';
  }

  isOverdue(dueDate?: string | null): boolean {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  }

  formatDate(d?: string | null): string {
    if (!d) return 'No due date';
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  getProjectColor(index: number): string {
    const colors = ['#6366f1', '#2563eb', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
    return colors[index % colors.length];
  }

  goToProfile():  void { this.router.navigate(['/main/profile']); }
  goToTasks():    void { this.router.navigate(['/main/tasks']); }
  goToProjects(): void { this.router.navigate(['/main/projects']); }
}
