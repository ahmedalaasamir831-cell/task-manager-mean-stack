import {
  Component,
  OnInit,
  inject,
  signal,
  computed,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../service/user/user.service';
import { User } from '../../models/user/user';
import { Avatar } from '../../sharedComponents/avatar/avatar';
import { Card } from '../../sharedComponents/card/card';
import { Button } from '../../sharedComponents/button/button';
import { Badge } from '../../sharedComponents/badge/badge';

// ─── Custom Validators ────────────────────────────────────────────────────────

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const group = control as FormGroup;
  const newPwd = group.get('newPassword')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return newPwd && confirm && newPwd !== confirm ? { mismatch: true } : null;
}

// ─── Toast type ───────────────────────────────────────────────────────────────

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, Avatar, Card, Button, Badge],
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  // ── State ──────────────────────────────────────────────────────────────────
  user = computed(() => this.userService.user());
  isLoadingProfile = signal(true);
  isSavingProfile = signal(false);
  isChangingPassword = signal(false);
  toasts = signal<Toast[]>([]);
  private toastCounter = 0;

  // ── Computed ───────────────────────────────────────────────────────────────
  initials = computed(() => {
    const u = this.user();
    if (!u?.name) return '??';
    return u.name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
  });

  memberSince = computed(() => {
    const u = this.user();
    if (!u?.createdAt) return '—';
    return new Date(u.createdAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  });

  // ── Forms ──────────────────────────────────────────────────────────────────
  profileForm!: FormGroup;
  passwordForm!: FormGroup;

  // ── Password strength ──────────────────────────────────────────────────────
  passwordStrength = signal(0); // 0-4

  get strengthLabel(): string {
    const map = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    return map[this.passwordStrength()] ?? '';
  }

  get strengthClass(): string {
    const map = ['', 'weak', 'fair', 'good', 'strong'];
    return map[this.passwordStrength()] ?? '';
  }

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.buildForms();
    this.loadProfile();
  }

  private buildForms(): void {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
    });

    this.passwordForm = this.fb.group(
      {
        oldPassword: ['', [Validators.required, Validators.minLength(6)]],
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: passwordsMatch }
    );

    // Watch new password to compute strength
    this.passwordForm.get('newPassword')?.valueChanges.subscribe((val: string) => {
      this.passwordStrength.set(this.calcStrength(val ?? ''));
    });
  }

  private loadProfile(): void {
    this.isLoadingProfile.set(true);
    this.userService.getProfile().subscribe({
      next: (res) => {
        if (res.user) {
          this.profileForm.patchValue({
            name: res.user.name,
            email: res.user.email,
          });
        }
        this.isLoadingProfile.set(false);
      },
      error: () => {
        this.isLoadingProfile.set(false);
        this.showToast('Failed to load profile. Please refresh.', 'error');
      },
    });
  }

  // ── Handlers ───────────────────────────────────────────────────────────────
  onSaveProfile(): void {
    this.profileForm.markAllAsTouched();
    if (this.profileForm.invalid || this.isSavingProfile()) return;
    this.isSavingProfile.set(true);

    this.userService.updateProfile(this.profileForm.value).subscribe({
      next: (res) => {
        if (res.user) {
          this.profileForm.patchValue({
            name: res.user.name,
            email: res.user.email,
          });
        }
        this.isSavingProfile.set(false);
        this.showToast('Profile updated successfully!', 'success');
      },
      error: (err) => {
        this.isSavingProfile.set(false);
        const errorMsg = err?.error?.message || 'Failed to update profile. Try again.';
        this.showToast(errorMsg, 'error');
      },
    });
  }

  onChangePassword(): void {
    this.passwordForm.markAllAsTouched();
    if (this.passwordForm.invalid || this.isChangingPassword()) return;
    this.isChangingPassword.set(true);

    const { oldPassword, newPassword } = this.passwordForm.value;
    this.userService.changePassword({ oldPassword, newPassword }).subscribe({
      next: () => {
        this.isChangingPassword.set(false);
        this.passwordForm.reset();
        this.passwordStrength.set(0);
        this.showToast('Password changed successfully!', 'success');
      },
      error: (err) => {
        this.isChangingPassword.set(false);
        const errorMsg = err?.error?.message || 'Failed to change password. Check your current password.';
        this.showToast(errorMsg, 'error');
      },
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  private calcStrength(pwd: string): number {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  }

  showToast(message: string, type: 'success' | 'error'): void {
    const id = ++this.toastCounter;
    this.toasts.update((t) => [...t, { id, message, type }]);
    setTimeout(() => {
      this.toasts.update((t) => t.filter((toast) => toast.id !== id));
    }, 4000);
  }

  // ── Convenience getters for template ──────────────────────────────────────
  get pf() { return this.profileForm.controls; }
  get pwf() { return this.passwordForm.controls; }
}
