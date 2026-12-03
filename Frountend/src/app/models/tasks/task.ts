export interface Task {

    _id: string;

    title: string;

    description?: string;

    priority: 'LOW' | 'MEDIUM' | 'HIGH';

    dueDate?: string;

    status: 'NOT_DONE' | 'DONE';

    createdBy: string;

    assigneeId?: string | null;

    projectId?: string | null;

    createdAt?: string;

    updatedAt?: string;

}