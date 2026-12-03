import { Component, Input as NgInput, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  imports: [FormsModule],
  templateUrl: './input.html',
  styleUrl: './input.css',
})
export class InputC {
  @NgInput() label = '';
  @NgInput() placeholder = '';
  @NgInput() type: 'text' | 'email' | 'password' | 'number' = 'text';
  @NgInput() value = '';
  @NgInput() disabled = false;
  @Output() valueChange = new EventEmitter<string>();

  onInput(val: string): void {
    this.value = val;
    this.valueChange.emit(val);
  }
}

// input.spec.ts (already in the project) expects the class under the name
// "Input" — keep both names so the existing test file still compiles.
export { InputC as Input };
