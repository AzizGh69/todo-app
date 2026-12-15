import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { HeadBar } from './head-bar';

describe('HeadBar', () => {
  let fixture: ComponentFixture<HeadBar>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeadBar],
      providers: [
        provideRouter([
          { path: 'todos', children: [] },
          { path: 'todos/new', children: [] },
          { path: 'login', children: [] },
        ]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeadBar);
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  const buttons = () => Array.from(element.querySelectorAll<HTMLAnchorElement>('nav .btn'));

  it('shows the "My Todo List" title', () => {
    expect(element.querySelector('h1')?.textContent?.trim()).toBe('My Todo List');
  });

  it('has the Todos, New and Sign in buttons styled btn btn-dark', () => {
    expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Todos', 'New', 'Sign in']);
    expect(buttons().every((b) => b.classList.contains('btn') && b.classList.contains('btn-dark'))).toBe(true);
  });

  it('links Todos to /todos, New to /todos/new and Sign in to /login', async () => {
    const router = TestBed.inject(Router);
    const expected = ['/todos', '/todos/new', '/login'];
    for (const [i, button] of buttons().entries()) {
      button.click();
      await fixture.whenStable();
      expect(router.url).toBe(expected[i]);
    }
  });
});
