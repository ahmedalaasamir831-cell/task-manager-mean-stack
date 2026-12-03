import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ProjectService } from '../../service/project/project.service';
import { Project } from '../../models/project/project';

@Component({
  selector: 'app-project-edit',
  imports: [FormsModule],
  templateUrl: './project-edit.html',
  styleUrl: './project-edit.css'
})
export class ProjectEdit implements OnInit {

  projectId: string | null = null;

  project: Project = {
    _id: '',
    name: '',
    description: '',
    ownerId: '',
    createdAt: '',
    updatedAt: ''
  };

  loading = true;
  saving = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService
  ) {}

  ngOnInit(): void {

    this.projectId =
      this.route.snapshot.paramMap.get('id');

    if (!this.projectId) {

      console.error('Project ID not found');

      this.router.navigate(['/projects']);

      return;
    }

    this.loadProject();
  }


  // GET PROJECT FROM BACKEND
  loadProject(): void {

    this.projectService
      .getProject(this.projectId!)
      .subscribe({

        next: (response) => {

          this.project = response.data;

          this.loading = false;

        },

        error: (error) => {

          console.error(
            'Failed to load project:',
            error
          );

          this.loading = false;

          this.router.navigate(['/projects']);

        }

      });

  }


  // UPDATE PROJECT
  saveProject(): void {

    if (!this.projectId) {
      return;
    }

    this.saving = true;

    const data = {
      name: this.project.name,
      description: this.project.description
    };

    this.projectService
      .updateProject(
        this.projectId,
        data
      )
      .subscribe({

        next: (response) => {

          console.log(
            'Project updated successfully:',
            response.data
          );

          this.saving = false;

          this.router.navigate([
            '/projects',
            this.projectId
          ]);

        },

        error: (error) => {

          console.error(
            'Failed to update project:',
            error
          );

          this.saving = false;

        }

      });

  }


  // CANCEL
  cancel(): void {

    if (!this.projectId) {

      this.router.navigate(['/projects']);

      return;
    }

    this.router.navigate([
      '/projects',
      this.projectId
    ]);

  }

}