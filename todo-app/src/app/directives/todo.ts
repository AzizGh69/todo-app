import { Directive, ElementRef, HostListener, inject } from '@angular/core';
import { SoundService } from '../services/sound.service';

/** Lifts a todo with a comic ink shadow (and a soft whoosh) while the mouse is over it. */
@Directive({
  selector: '[appTodo]',
})
export class TodoDirective {
  /** Access to the DOM element through nativeElement. */
  private element = inject<ElementRef<HTMLElement>>(ElementRef);
  private sound = inject(SoundService);

  static readonly SHADOW = '6px 6px 0 #1a1a1a';

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.setShadow(TodoDirective.SHADOW);
    this.element.nativeElement.style.transform = 'translate(-2px, -2px)';
    this.sound.hover();
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.setShadow('');
    this.element.nativeElement.style.transform = '';
  }

  /** Sets (or removes with '') the CSS box-shadow of the element. */
  setShadow(shadow: string): void {
    this.element.nativeElement.style.boxShadow = shadow;
  }
}
