import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { UserResponse } from '../../models/user/user-response';
import { UpdateProfileRequest } from '../../models/user/update-profile-request';
import { ChangePassRequest } from '../../models/user/change-pass-request';
import { User } from '../../models/user/user';

@Injectable({
  providedIn: 'root',
})
export class UserService {
    private http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:5000/api/users';

    user = signal<User | null>(null);

    getProfile(): Observable<UserResponse> {
        return this.http.get<UserResponse>( `${this.baseUrl}/profile` ).pipe(
            tap(res => {
                if (res.user) {
                    this.user.set(res.user);
                }
            })
        );
    }

    updateProfile(data: UpdateProfileRequest): Observable<UserResponse> {
        return this.http.put<UserResponse>( `${this.baseUrl}/profile`, data ).pipe(
            tap(res => {
                if (res.user) {
                    this.user.set(res.user);
                }
            })
        );
    }

    changePassword(data: ChangePassRequest): Observable<UserResponse> {
        return this.http.put<UserResponse>( `${this.baseUrl}/change-password`, data );
    }
}
