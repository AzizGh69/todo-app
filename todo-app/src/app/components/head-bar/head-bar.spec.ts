import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { HeadBar } from './head-bar';

describe('HeadBar', () => {
  let fixture: ComponentFixture<HeadBar>;
  let element: HTMLElement;

  async function create(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [HeadBar],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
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
  }

  const buttons = () => Array.from(element.querySelectorAll<HTMLElement>('nav .btn'));

  afterEach(() => localStorage.clear());

  describe('signed out', () => {
    beforeEach(async () => {
      localStorage.clear();
      await create();
    });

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

  describe('signed in', () => {
    beforeEach(async () => {
      localStorage.setItem('token', 'ffo33dde');
      await create();
    });

    it('shows Sign out instead of Sign in', () => {
      expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Todos', 'New', 'Sign out']);
    });

    it('Sign out removes the token and shows Sign in again', async () => {
      buttons()[2].click();
      await fixture.whenStable();
      expect(localStorage.getItem('token')).toBeNull();
      expect(buttons()[2].textContent?.trim()).toBe('Sign in');
      expect(TestBed.inject(Router).url).toBe('/login');
    });
  });
});
