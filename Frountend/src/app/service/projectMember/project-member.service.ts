import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProjectMemberResponse } from '../../models/projectMember/project-member-response';

@Injectable({
  providedIn: 'root',
})
export class ProjectMemberService {
    private http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:5000/api/projects';

    getProjectMembers( projectId: string ): Observable<ProjectMemberResponse> {
        return this.http.get<ProjectMemberResponse>( `${this.baseUrl}/${projectId}/members` );
    }

    addMember( projectId: string, emailOrUserId: string ): Observable<ProjectMemberResponse> {
        return this.http.post<ProjectMemberResponse>( `${this.baseUrl}/${projectId}/members`, { email: emailOrUserId } );
    }

    removeMember( projectId: string, userId: string ): Observable<ProjectMemberResponse> {
        return this.http.delete<ProjectMemberResponse>( `${this.baseUrl}/${projectId}/members/${userId}` );
    }

    updateMemberRole( projectId: string, userId: string, role: 'OWNER' | 'ADMIN' | 'MEMBER' | 'owner' | 'admin' | 'member' ): Observable<ProjectMemberResponse> {
        return this.http.patch<ProjectMemberResponse>( `${this.baseUrl}/${projectId}/members/${userId}`, { role } );
    }

}
