import { Component, Input, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UserService } from '../../service/user/user.service';
import { Avatar } from '../../sharedComponents/avatar/avatar';
import { User } from '../../models/user/user';

@Component({
  imports: [RouterLink, RouterLinkActive, Avatar],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar implements OnInit {
  private userService = inject(UserService);

  @Input() isCollapsed = false;

  user = computed(() => this.userService.user());

  initials = computed(() => {
    const u = this.user();
    if (!u?.name) return '?';
    return u.name
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
  });

  displayName = computed(() => this.user()?.name ?? 'Loading...');

  ngOnInit(): void {
    if (!this.userService.user()) {
      this.userService.getProfile().subscribe({
        error: () => { /* silently fail — token may not be ready */ }
      });
    }
  }
}
