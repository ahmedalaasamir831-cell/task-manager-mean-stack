import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '../../sharedComponents/button/button';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [Button],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private router = inject(Router);

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
