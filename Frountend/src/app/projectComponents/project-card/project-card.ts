import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';

import { Project } from '../../models/project/project';

@Component({
  selector: 'app-project-card',
  imports: [DatePipe],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css'
})
export class ProjectCard {

  @Input()
  project!: Project;

  @Output()
  edit = new EventEmitter<Project>();

  @Output()
  delete = new EventEmitter<Project>();

  showMenu = false;

  constructor(
    private router: Router
  ) {}

  openProject(): void {

    this.router.navigate([
      '/main/projects',
      this.project._id
    ]);

  }

  editProject(): void {

    this.showMenu = false;

    this.edit.emit(this.project);

  }

  deleteProject(): void {

    this.showMenu = false;

    this.delete.emit(this.project);

  }

  toggleMenu(): void {

    this.showMenu = !this.showMenu;

  }

}