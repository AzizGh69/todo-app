import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TodoDirective } from './todo';

@Component({
  imports: [TodoDirective],
  template: `<div appTodo>IT</div>`,
})
class Host {}

describe('TodoDirective', () => {
  let div: HTMLElement;

  beforeEach(async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    div = fixture.nativeElement.querySelector('div');
  });

  it('has no shadow at first', () => {
    expect(div.style.boxShadow).toBe('');
  });

  it('adds the ink shadow on mouseenter and removes it on mouseleave', () => {
    div.dispatchEvent(new MouseEvent('mouseenter'));
    expect(div.style.boxShadow).toContain('6px 6px');

    div.dispatchEvent(new MouseEvent('mouseleave'));
    expect(div.style.boxShadow).toBe('');
  });
});
