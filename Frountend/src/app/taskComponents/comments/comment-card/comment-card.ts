import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Comment, CommentAuthor } from '../../../models/comment/comment';
import { CommentForm } from '../comment-form/comment-form';

@Component({
  selector: 'app-comment-card',
  imports: [DatePipe, CommentForm],
  templateUrl: './comment-card.html',
  styleUrl: './comment-card.css'
})
export class CommentCard implements OnChanges {

  @Input()
  comment!: Comment;

  @Input()
  currentUserId = '';

  @Input()
  saving = false;

  @Output()
  edited = new EventEmitter<{ commentId: string; content: string }>();

  @Output()
  deleted = new EventEmitter<string>();

  editing = false;
  confirmingDelete = false;

  ngOnChanges(changes: SimpleChanges): void {
    // the parent swaps in the server's updated comment object once a save
    // succeeds — use that as the signal to close the edit form
    if (changes['comment'] && !changes['comment'].firstChange) {
      this.editing = false;
    }
  }

  get author(): CommentAuthor | null {
    return typeof this.comment.userId === 'object' ? this.comment.userId : null;
  }

  get authorInitial(): string {
    const name = this.author?.name;
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  get isOwner(): boolean {
    const authorId = this.author ? this.author._id : (this.comment.userId as string);
    return !!this.currentUserId && authorId === this.currentUserId;
  }

  startEdit(): void {
    this.editing = true;
  }

  saveEdit(content: string): void {
    this.edited.emit({ commentId: this.comment._id, content });
  }

  cancelEdit(): void {
    this.editing = false;
  }

  askDelete(): void {
    this.confirmingDelete = true;
  }

  cancelDelete(): void {
    this.confirmingDelete = false;
  }

  confirmDelete(): void {
    this.deleted.emit(this.comment._id);
  }

}
