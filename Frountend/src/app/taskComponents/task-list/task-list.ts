import { Component, OnInit, OnChanges, SimpleChanges, Input, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, TaskPriority } from '../../models/task/task';
import { TaskService } from '../../service/task/task.service';
import { ProjectMemberService } from '../../service/projectMember/project-member.service';
import { ProjectService } from '../../service/project/project.service';
import { ProjectMember } from '../../models/projectMember/project-member';

@Component({
  selector: 'app-task-list',
  imports: [DatePipe, FormsModule],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css'
})
export class TaskList implements OnInit, OnChanges {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private taskService = inject(TaskService);
  private projectMemberService = inject(ProjectMemberService);
  private projectService = inject(ProjectService);
  private cdr = inject(ChangeDetectorRef);

  @Input() projectId: string | null = null;
  @Input() showBackButton = true;
  tasks: Task[] = [];
  members: ProjectMember[] = [];

  loading = true;
  errorMessage = '';

  showCreateForm = false;
  creating = false;
  createError = '';

  newTitle = '';
  newDescription = '';
  newPriority: TaskPriority = 'MEDIUM';
  newDueDate = '';
  newAssigneeId = '';

  ngOnInit(): void {
    if (!this.projectId) {
      this.projectId = this.route.snapshot.paramMap.get('projectId') ?? this.route.snapshot.paramMap.get('id') ?? '';
    }

    if (!this.projectId) {
      this.errorMessage = 'Project ID not found.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.loadTasks();
    this.loadMembers();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectId'] && !changes['projectId'].firstChange && this.projectId) {
      this.loadTasks();
      this.loadMembers();
    }
  }

  loadTasks(): void {
    if (!this.projectId) return;
    this.loading = true;
    this.errorMessage = '';

    this.taskService.getTasks({ projectId: this.projectId }).subscribe({
      next: (res) => {
        this.tasks = res.data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not load tasks';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadMembers(): void {
    if (!this.projectId) return;
    this.projectMemberService.getProjectMembers(this.projectId).subscribe({
      next: (res) => {
        this.members = res.data ?? [];
        this.projectService.getProject(this.projectId!).subscribe({
          next: (projRes) => {
            const project = projRes.data;
            if (project && project.ownerId) {
              const ownerExists = this.members.some(m => this.memberId(m) === project.ownerId);
              if (!ownerExists) {
                this.members = [
                  {
                    _id: 'owner-' + project.ownerId,
                    projectId: this.projectId!,
                    userId: { _id: project.ownerId, name: 'Project Owner', email: '' },
                    role: 'OWNER',
                    createdAt: '',
                    updatedAt: ''
                  },
                  ...this.members
                ];
              }
            }
            this.cdr.detectChanges();
          },
          error: () => { this.cdr.detectChanges(); }
        });
      },
      error: () => { this.cdr.detectChanges(); }
    });
  }

  memberName(member: ProjectMember): string {
    if (typeof member.userId === 'string') {
      return member.userId;
    }
    return member.userId?.name || 'Unknown Member';
  }

  memberId(member: ProjectMember): string {
    if (typeof member.userId === 'string') {
      return member.userId;
    }
    return member.userId?._id || '';
  }

  assigneeName(task: Task): string {
    if (!task.assigneeId) return 'Unassigned';
    if (typeof task.assigneeId === 'object') {
      return task.assigneeId.name || task.assigneeId.email || 'Assigned';
    }
    const found = this.members.find(m => this.memberId(m) === task.assigneeId);
    return found ? this.memberName(found) : 'Assigned Member';
  }

  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    this.createError = '';
    this.cdr.detectChanges();
  }

  submitCreate(): void {
    if (!this.newTitle.trim()) {
      return;
    }

    if (!this.newAssigneeId) {
      this.createError = 'Please choose an assignee — project tasks need one.';
      this.cdr.detectChanges();
      return;
    }

    this.creating = true;
    this.createError = '';
    this.cdr.detectChanges();

    this.taskService.createTask({
      title: this.newTitle.trim(),
      description: this.newDescription.trim() || undefined,
      priority: this.newPriority,
      dueDate: this.newDueDate || undefined,
      assigneeId: this.newAssigneeId,
      projectId: this.projectId!,
    }).subscribe({
      next: (res) => {
        this.tasks = [...this.tasks, res.data];
        this.creating = false;
        this.showCreateForm = false;
        this.newTitle = '';
        this.newDescription = '';
        this.newPriority = 'MEDIUM';
        this.newDueDate = '';
        this.newAssigneeId = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.createError = err?.error?.message || 'Could not create task';
        this.creating = false;
        this.cdr.detectChanges();
      }
    });
  }

  openTask(task: Task): void {
    this.router.navigate(['/main/tasks', task._id]);
  }

  goBack(): void {
    if (this.projectId) {
      this.router.navigate(['/main/projects', this.projectId]);
    } else {
      this.router.navigate(['/main/projects']);
    }
  }

}
