export type ProjectMemberRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'owner' | 'admin' | 'member';

export interface ProjectMember {
    _id: string;
    projectId: string;
    userId: string | { _id: string; name: string; email: string };
    role: ProjectMemberRole;
    createdAt: string;
    updatedAt: string;
}
