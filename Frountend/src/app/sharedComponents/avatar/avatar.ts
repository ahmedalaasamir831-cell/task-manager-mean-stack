import { Component, Input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-avatar',
  styleUrl: './avatar.css',
  templateUrl: './avatar.html',
})
export class Avatar {
  @Input()
  initials = '';

  @Input()
  size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
}
