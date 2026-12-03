import { ProjectMember } from "./project-member";

export interface ProjectMemberResponse {
    success: boolean;
    message: string;
    data?: ProjectMember[];
}
