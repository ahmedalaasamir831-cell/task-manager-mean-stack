export interface CommentAuthor {
    _id: string;
    name: string;
    email: string;
}

export interface Comment {
    _id: string;
    taskId: string;
    // backend populates this with { _id, name, email } — kept as a union
    // in case a raw id ever slips through unpopulated
    userId: CommentAuthor | string;
    content: string;
    createdAt: string;
    updatedAt: string;
}
