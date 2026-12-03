import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-comment-form',
  imports: [FormsModule],
  templateUrl: './comment-form.html',
  styleUrl: './comment-form.css'
})
export class CommentForm {

  @Input()
  initialContent = '';

  @Input()
  mode: 'create' | 'edit' = 'create';

  @Input()
  submitting = false;

  @Output()
  submitted = new EventEmitter<string>();

  @Output()
  cancelled = new EventEmitter<void>();

  content = '';

  ngOnInit(): void {
    this.content = this.initialContent;
  }

  submit(): void {
    const trimmed = this.content.trim();

    if (!trimmed) {
      return;
    }

    this.submitted.emit(trimmed);

    if (this.mode === 'create') {
      this.content = '';
    }
  }

  cancel(): void {
    this.cancelled.emit();
  }

}
