import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Button } from '../../../sharedComponents/button/button';
import { Card } from '../../../sharedComponents/card/card';
import { AuthService } from '../../../service/auth/auth.service';
import { TokenService } from '../../../service/token/token.service';
import { RegisterRequest } from '../../../models/auth/register-request';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, Button, Card],
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private fb           = inject(FormBuilder);
  private authService  = inject(AuthService);
  private tokenService = inject(TokenService);
  private router       = inject(Router);

  isLoading    = signal(false);
  errorMessage = signal('');
  showPassword = signal(false);

  registerForm = this.fb.nonNullable.group({
    name: [
      '',
      [Validators.required, Validators.minLength(2)]
    ],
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
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid || this.isLoading()) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    const data: RegisterRequest = this.registerForm.getRawValue();

    this.authService.register(data).subscribe({
      next: (response) => {
        this.isLoading.set(false);

        if (!response.success) {
          this.errorMessage.set(response.message || 'Registration failed.');
          return;
        }

        if (response.token) {
          this.tokenService.setToken(response.token);
          this.router.navigate(['/main/dashboard']);
          return;
        }

        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          err?.error?.message || 'Unable to create your account. Please try again.'
        );
      }
    });
  }

  get f() { return this.registerForm.controls; }
}
