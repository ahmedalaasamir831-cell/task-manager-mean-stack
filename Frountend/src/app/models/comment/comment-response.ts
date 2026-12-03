import { Comment } from "./comment";

export interface CommentResponse {
    success: boolean;
    data: Comment;
}

export interface CommentsResponse {
    success: boolean;
    data: Comment[];
}

export interface DeleteCommentResponse {
    success: boolean;
    message: string;
}
