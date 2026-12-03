import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthResponse } from '../../models/auth/auth-response';
import { Observable } from 'rxjs';
import { RegisterRequest } from '../../models/auth/register-request';
import { LoginRequest } from '../../models/auth/login-request';
import { LogoutResponse } from '../../models/auth/logout-response';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
    private http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:5000/api/auth';

    register(data: RegisterRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>( `${this.baseUrl}/register`, data );
    }

    login(data: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>( `${this.baseUrl}/login`, data );
    }

    me(): Observable<AuthResponse> {
        return this.http.get<AuthResponse>( `${this.baseUrl}/me` );
    }

    logout(): Observable<LogoutResponse> {
        return this.http.post<LogoutResponse>( `${this.baseUrl}/logout`, {});
    }
}
