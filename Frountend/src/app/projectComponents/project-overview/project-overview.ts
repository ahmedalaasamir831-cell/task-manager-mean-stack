import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Input,
  inject
} from '@angular/core';
import {
  ActivatedRoute,
  Router
} from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskList } from '../../taskComponents/task-list/task-list';
import {
  ProjectService,
  Project
} from '../../service/project/project.service';
import { ProjectMemberService } from '../../service/projectMember/project-member.service';
import { AuthService } from '../../service/auth/auth.service';
import { ProjectMember } from '../../models/projectMember/project-member';

@Component({
  selector: 'app-project-overview',
  imports: [DatePipe, FormsModule, TaskList],
  templateUrl: './project-overview.html',
  styleUrl: './project-overview.css'
})
export class ProjectOverview implements OnInit {
  @Input() projectId: string | null = null;

  project: Project | null = null;
  members: ProjectMember[] = [];
  currentUserId = '';

  loading = true;
  errorMessage = '';

  activeTab: 'tasks' | 'members' = 'tasks';

  // Member Management state
  showAddMemberModal = false;
  newMemberEmail = '';
  memberError = '';
  addingMember = false;
  updatingRoleUserId: string | null = null;

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private projectMemberService = inject(ProjectMemberService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.projectId = this.route.snapshot.paramMap.get('id');

    if (!this.projectId) {
      this.loading = false;
      this.errorMessage = 'Project ID not found.';
      this.cdr.detectChanges();
      return;
    }

    this.loadCurrentUser();
    this.loadProject();
    this.loadMembers();
  }

  loadCurrentUser(): void {
    this.authService.me().subscribe({
      next: (res) => {
        this.currentUserId = res.user?._id ?? '';
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }

  get isProjectOwner(): boolean {
    if (!this.project || !this.currentUserId) return false;
    const ownerId = typeof this.project.ownerId === 'object'
      ? (this.project.ownerId as any)._id
      : this.project.ownerId;
    return ownerId === this.currentUserId;
  }

  loadProject(): void {
    this.loading = true;
    this.projectService.getProject(this.projectId!).subscribe({
      next: (response) => {
        this.project = response.data as Project;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to load project.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadMembers(): void {
    if (!this.projectId) return;
    this.projectMemberService.getProjectMembers(this.projectId).subscribe({
      next: (response) => {
        this.members = response.data || [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.members = [];
        this.cdr.detectChanges();
      }
    });
  }

  setActiveTab(tab: 'tasks' | 'members'): void {
    this.activeTab = tab;
  }

  openAddMemberModal(): void {
    this.newMemberEmail = '';
    this.memberError = '';
    this.showAddMemberModal = true;
  }

  closeAddMemberModal(): void {
    this.showAddMemberModal = false;
    this.newMemberEmail = '';
    this.memberError = '';
  }

  submitAddMember(): void {
    if (!this.newMemberEmail.trim() || !this.projectId) return;

    this.addingMember = true;
    this.memberError = '';

    this.projectMemberService.addMember(this.projectId, this.newMemberEmail.trim()).subscribe({
      next: () => {
        this.addingMember = false;
        this.closeAddMemberModal();
        this.loadMembers();
      },
      error: (err) => {
        this.addingMember = false;
        this.memberError = err?.error?.message || 'Could not add member.';
        this.cdr.detectChanges();
      }
    });
  }

  changeMemberRole(member: ProjectMember, newRole: 'ADMIN' | 'MEMBER'): void {
    if (!this.projectId) return;
    const userId = this.memberUserId(member);
    this.updatingRoleUserId = userId;
    this.cdr.detectChanges();

    this.projectMemberService.updateMemberRole(this.projectId, userId, newRole).subscribe({
      next: () => {
        this.updatingRoleUserId = null;
        this.loadMembers();
      },
      error: (err) => {
        this.updatingRoleUserId = null;
        alert(err?.error?.message || 'Could not update member role.');
        this.cdr.detectChanges();
      }
    });
  }

  removeMember(member: ProjectMember): void {
    const name = this.memberName(member);
    if (!confirm(`Are you sure you want to remove ${name} from this project?`)) return;

    const userId = this.memberUserId(member);
    this.projectMemberService.removeMember(this.projectId!, userId).subscribe({
      next: () => {
        this.loadMembers();
      },
      error: (err) => {
        alert(err?.error?.message || 'Could not remove member.');
      }
    });
  }

  memberName(member: ProjectMember): string {
    if (typeof member.userId === 'string') {
      return member.userId;
    }
    return member.userId?.name || 'Unknown User';
  }

  memberEmail(member: ProjectMember): string {
    if (typeof member.userId === 'object' && member.userId) {
      return member.userId.email;
    }
    return '';
  }

  memberUserId(member: ProjectMember): string {
    if (typeof member.userId === 'string') {
      return member.userId;
    }
    return member.userId?._id || '';
  }

  editProject(): void {
    if (!this.projectId) return;
    this.router.navigate(['/main/projects', this.projectId, 'edit']);
  }

  deleteProject(): void {
    if (!this.project || !this.projectId) return;

    const confirmed = confirm(`Are you sure you want to delete "${this.project.name}"?`);
    if (!confirmed) return;

    this.projectService.deleteProject(this.projectId).subscribe({
      next: () => {
        this.router.navigate(['/main/projects']);
      },
      error: (error) => {
        console.error('FAILED TO DELETE PROJECT:', error);
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/main/projects']);
  }
}