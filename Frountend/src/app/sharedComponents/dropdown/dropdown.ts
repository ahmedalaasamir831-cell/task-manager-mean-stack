import { Component, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-dropdown',
  styleUrl: './dropdown.css',
  templateUrl: './dropdown.html',
})
export class Dropdown {
  @Input() 
  items: string[] = [];

  @Input() 
  placeholder = 'Options';

  @Output() 
  itemSelected = new EventEmitter<string>();

  isOpen = false;


  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }


  selectItem(item: string): void {
    this.itemSelected.emit(item);

    this.isOpen = false;
  }


  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent): void {

    const target = event.target as Node;

    if (!this.elementRef.nativeElement.contains(target)) {
      this.isOpen = false;
    }
  }


  constructor(private elementRef: ElementRef) {}
}
