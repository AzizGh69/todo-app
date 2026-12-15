import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/** Shows a shadow under a todo while the mouse is over it. */
@Directive({
  selector: '[appTodo]',
})
export class TodoDirective {
  /** Access to the DOM element through nativeElement. */
  private element = inject<ElementRef<HTMLElement>>(ElementRef);

  static readonly SHADOW = '5px 5px 10px 2px rgba(0, 0, 0, 0.5)';

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.setShadow(TodoDirective.SHADOW);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.setShadow('');
  }

  /** Sets (or removes with '') the CSS box-shadow of the element. */
  setShadow(shadow: string): void {
    this.element.nativeElement.style.boxShadow = shadow;
  }
}
