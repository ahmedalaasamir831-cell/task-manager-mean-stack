import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../service/project/project.service';
import { Project } from '../../models/project/project';
import { ProjectCard } from '../project-card/project-card';
import { ProjectForm } from '../project-form/project-form';

@Component({
  selector: 'app-projects',
  imports: [
    FormsModule,
    ProjectCard,
    ProjectForm
  ],
  templateUrl: './projects.html',
  styleUrl: './projects.css'
})
export class Projects implements OnInit {
  projects: Project[] = [];
  searchTerm = '';
  showForm = false;
  editingProject: Project | null = null;
  loading = true;

  constructor(
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  get filteredProjects(): Project[] {
    if (!this.searchTerm.trim()) {
      return this.projects;
    }
    const query = this.searchTerm.toLowerCase();
    return this.projects.filter(
      p => p.name.toLowerCase().includes(query) || (p.description && p.description.toLowerCase().includes(query))
    );
  }

  loadProjects(): void {
    this.loading = true;
    this.projectService.getProjects().subscribe({
      next: (response) => {
        this.projects = response.data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Failed to load projects:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openCreateForm(): void {
    this.editingProject = null;
    this.showForm = true;
  }

  openEditForm(project: Project): void {
    this.editingProject = project;
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingProject = null;
  }

  saveProject(data: { name: string; description: string }): void {
    if (this.editingProject) {
      this.projectService.updateProject(this.editingProject._id, data).subscribe({
        next: (response) => {
          const index = this.projects.findIndex(p => p._id === this.editingProject?._id);
          if (index !== -1) {
            this.projects[index] = response.data;
            this.projects = [...this.projects];
          }
          this.closeForm();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Failed to update project:', error);
        }
      });
    } else {
      this.projectService.createProject(data).subscribe({
        next: (response) => {
          this.projects = [response.data, ...this.projects];
          this.closeForm();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Failed to create project:', error);
        }
      });
    }
  }

  deleteProject(project: Project): void {
    const confirmed = confirm(`Are you sure you want to delete "${project.name}"?`);
    if (!confirmed) return;

    this.projectService.deleteProject(project._id).subscribe({
      next: () => {
        this.projects = this.projects.filter(p => p._id !== project._id);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Failed to delete project:', error);
      }
    });
  }
}