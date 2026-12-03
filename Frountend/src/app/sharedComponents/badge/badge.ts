import { Component, Input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-badge',
  styleUrl: './badge.css',
  templateUrl: './badge.html',
})
export class Badge {
  @Input() 
  variant: 'default' | 'primary' | 'success' | 'warning' | 'error' = 'default';
}
