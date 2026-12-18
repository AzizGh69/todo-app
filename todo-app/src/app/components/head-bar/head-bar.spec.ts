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

  const query = <T extends HTMLElement>(selector: string) => element.querySelector(selector) as T;

  async function openMenu(): Promise<void> {
    query<HTMLButtonElement>('.profile-button').click();
    await fixture.whenStable();
  }

  afterEach(() => localStorage.clear());

  describe('signed out', () => {
    beforeEach(async () => {
      localStorage.clear();
      await create();
    });

    it('shows the "My Todo List" logo', () => {
      expect(query('h1')?.textContent?.trim()).toBe('My Todo List');
    });

    it('has Todos and a round + (New) button', () => {
      expect(query('.main-nav a[href="/todos"]')?.textContent?.trim()).toBe('Todos');
      const plus = query('.nav-new');
      expect(plus.getAttribute('aria-label')).toBe('New');
      expect(plus.querySelector('svg')?.getAttribute('data-icon')).toBe('plus');
    });

    it('Todos goes to /todos and + goes to /todos/new', async () => {
      const router = TestBed.inject(Router);
      query<HTMLAnchorElement>('.main-nav a[href="/todos"]').click();
      await fixture.whenStable();
      expect(router.url).toBe('/todos');

      query<HTMLAnchorElement>('.nav-new').click();
      await fixture.whenStable();
      expect(router.url).toBe('/todos/new');
    });

    it('the profile icon opens a menu with Sign in', async () => {
      expect(query('.profile-menu')).toBeNull();
      await openMenu();
      expect(query('.profile-menu a')?.textContent?.trim()).toBe('Sign in');
    });

    it('the sound button mutes and unmutes', async () => {
      const button = query<HTMLButtonElement>('.main-nav button');
      button.click();
      await fixture.whenStable();
      expect(localStorage.getItem('muted')).toBe('true');
      expect(button.getAttribute('aria-label')).toBe('Turn sound on');
    });
  });

  describe('signed in', () => {
    beforeEach(async () => {
      localStorage.setItem('token', 'ffo33dde');
      localStorage.setItem('login', 'mail@gmail.com');
      await create();
    });

    it('the profile menu shows the user and a Sign out button', async () => {
      await openMenu();
      expect(query('.profile-menu .who')?.textContent).toContain('mail@gmail.com');
      expect(query('.profile-menu button')?.textContent?.trim()).toBe('Sign out');
    });

    it('Sign out removes the token, closes the menu and goes to /login', async () => {
      await openMenu();
      query<HTMLButtonElement>('.profile-menu button').click();
      await fixture.whenStable();

      expect(localStorage.getItem('token')).toBeNull();
      expect(query('.profile-menu')).toBeNull();
      expect(TestBed.inject(Router).url).toBe('/login');
    });

    it('clicking outside closes the menu', async () => {
      await openMenu();
      document.body.click();
      await fixture.whenStable();
      expect(query('.profile-menu')).toBeNull();
    });
  });
});
