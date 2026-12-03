import { Component, EventEmitter, inject, Output } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../service/auth/auth.service';
import { TokenService } from '../../service/token/token.service';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {

  private authService = inject(AuthService);
  private tokenService = inject(TokenService);
  private router = inject(Router);

  @Output() 
  toggleSidebar = new EventEmitter<void>();

  onToggleSidebar(): void {
    this.toggleSidebar.emit();
  }

  isLoggingOut = false;

  onLogout(): void {

    if (this.isLoggingOut) {
      return;
    }
    this.isLoggingOut = true;
    
    this.authService.logout().subscribe({
      next: () => {
        this.tokenService.removeToken();
        this.router.navigate(['/auth/login']);
      },

      error: () => {
        this.tokenService.removeToken();
        this.router.navigate(['/auth/login']);
      }
    });
  }
}
