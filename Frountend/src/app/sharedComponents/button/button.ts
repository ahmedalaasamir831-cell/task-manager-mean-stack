import { Component, Input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-button',
  styleUrl: './button.css',
  templateUrl: './button.html',
})
export class Button {
  @Input() 
  variant: 'primary' | 'secondary' | 'ghost' | 'danger' = 'primary';

  @Input() 
  disabled = false;

  @Input() 
  loading = false;

  @Input()
  type: 'button' | 'submit' | 'reset' = 'button';

}
