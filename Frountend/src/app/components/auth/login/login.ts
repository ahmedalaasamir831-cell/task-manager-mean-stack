import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../service/auth/auth.service';
import { TokenService } from '../../../service/token/token.service';
import { LoginRequest } from '../../../models/auth/login-request';
import { Button } from '../../../sharedComponents/button/button';
import { Card } from '../../../sharedComponents/card/card';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, Button, Card],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private fb           = inject(FormBuilder);
  private authService  = inject(AuthService);
  private tokenService = inject(TokenService);
  private router       = inject(Router);

  isLoading    = signal(false);
  errorMessage = signal('');
  showPassword = signal(false);

  loginForm = this.fb.nonNullable.group({
    email: [
      '',
      [Validators.required, Validators.email]
    ],
    password: [
      '',
      [Validators.required, Validators.minLength(6)]
    ]
  });

  togglePasswordVisibility(): void {
    this.showPassword.update(v => !v);
  }

  onSubmit(): void {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid || this.isLoading()) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    const credentials: LoginRequest = this.loginForm.getRawValue();

    this.authService.login(credentials).subscribe({
      next: (response) => {
        this.isLoading.set(false);

        if (!response.success) {
          this.errorMessage.set(response.message || 'Login failed. Check your credentials.');
          return;
        }

        if (!response.token) {
          this.errorMessage.set('Login succeeded but no session token was issued.');
          return;
        }

        this.tokenService.setToken(response.token);
        this.router.navigate(['/main/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          err?.error?.message || 'Unable to connect to server. Please check your network.'
        );
      }
    });
  }

  get f() { return this.loginForm.controls; }
}
