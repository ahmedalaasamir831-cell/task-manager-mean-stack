import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Project } from '../../models/project/project';

@Component({
  selector: 'app-project-form',
  imports: [FormsModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css'
})
export class ProjectForm {

  @Input()
  editingProject: Project | null = null;

  @Output()
  close = new EventEmitter<void>();

  @Output()
  save = new EventEmitter<{
    name: string;
    description: string;
  }>();

  name = '';

  description = '';

  ngOnInit(): void {

    if (this.editingProject) {

      this.name =
        this.editingProject.name;

      this.description =
        this.editingProject.description || '';

    }

  }

  onSubmit(): void {

    if (!this.name.trim()) {
      return;
    }

    console.log('CREATE BUTTON WORKED');

    this.save.emit({

      name: this.name.trim(),

      description:
        this.description.trim()

    });

  }

  onClose(): void {

    this.close.emit();

  }

}