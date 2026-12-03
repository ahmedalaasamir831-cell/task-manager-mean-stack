import { Component, Input, OnChanges, OnInit, SimpleChanges, inject, ChangeDetectorRef } from '@angular/core';
import { Comment } from '../../../models/comment/comment';
import { CommentService } from '../../../service/comment/comment.service';
import { AuthService } from '../../../service/auth/auth.service';
import { CommentCard } from '../comment-card/comment-card';
import { CommentForm } from '../comment-form/comment-form';

@Component({
  selector: 'app-comments-list',
  imports: [CommentCard, CommentForm],
  templateUrl: './comments-list.html',
  styleUrl: './comments-list.css'
})
export class CommentsList implements OnInit, OnChanges {

  @Input({ required: true })
  taskId!: string;

  private commentService = inject(CommentService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  comments: Comment[] = [];
  currentUserId = '';

  loading = false;
  posting = false;
  savingCommentId: string | null = null;
  errorMessage = '';

  ngOnInit(): void {
    this.authService.me().subscribe({
      next: (res) => {
        this.currentUserId = res.user?._id ?? '';
        this.cdr.detectChanges();
      },
      error: () => { /* not fatal */ }
    });

    this.loadComments();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['taskId'] && !changes['taskId'].firstChange) {
      this.loadComments();
    }
  }

  loadComments(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.commentService.getComments(this.taskId).subscribe({
      next: (res) => {
        this.comments = res.data ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not load comments';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  addComment(content: string): void {
    this.posting = true;
    this.cdr.detectChanges();

    this.commentService.addComment(this.taskId, content).subscribe({
      next: (res) => {
        this.comments = [...this.comments, res.data];
        this.posting = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not post comment';
        this.posting = false;
        this.cdr.detectChanges();
      }
    });
  }

  editComment(event: { commentId: string; content: string }): void {
    this.savingCommentId = event.commentId;
    this.cdr.detectChanges();

    this.commentService.updateComment(event.commentId, event.content).subscribe({
      next: (res) => {
        this.comments = this.comments.map(c => c._id === event.commentId ? res.data : c);
        this.savingCommentId = null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not update comment';
        this.savingCommentId = null;
        this.cdr.detectChanges();
      }
    });
  }

  deleteComment(commentId: string): void {
    this.commentService.deleteComment(commentId).subscribe({
      next: () => {
        this.comments = this.comments.filter(c => c._id !== commentId);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not delete comment';
        this.cdr.detectChanges();
      }
    });
  }

}
