import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CommentResponse, CommentsResponse, DeleteCommentResponse } from '../../models/comment/comment-response';

@Injectable({ providedIn: 'root' })
export class CommentService {
    private http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:5000/api';

    getComments(taskId: string): Observable<CommentsResponse> {
        return this.http.get<CommentsResponse>(`${this.baseUrl}/tasks/${taskId}/comments`);
    }

    addComment(taskId: string, content: string): Observable<CommentResponse> {
        return this.http.post<CommentResponse>(`${this.baseUrl}/tasks/${taskId}/comments`, { content });
    }

    updateComment(commentId: string, content: string): Observable<CommentResponse> {
        return this.http.put<CommentResponse>(`${this.baseUrl}/comments/${commentId}`, { content });
    }

    deleteComment(commentId: string): Observable<DeleteCommentResponse> {
        return this.http.delete<DeleteCommentResponse>(`${this.baseUrl}/comments/${commentId}`);
    }
}
