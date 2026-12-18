import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TodoReactiveForm } from './todo-reactive-form';

describe('TodoReactiveForm', () => {
  let fixture: ComponentFixture<TodoReactiveForm>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [TodoReactiveForm],
      providers: [
        provideRouter([{ path: 'todos', children: [] }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoReactiveForm);
    await fixture.whenStable();
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  function type(selector: string, value: string): void {
    const field = element.querySelector(selector) as HTMLInputElement;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  const submit = () => (element.querySelector('button[type="submit"]') as HTMLButtonElement).click();

  it('shows Login, Password and a Login button (Figure 7)', () => {
    const labels = Array.from(element.querySelectorAll('label')).map((l) => l.textContent?.trim());
    expect(labels).toEqual(['Login', 'Password']);
    expect((element.querySelector('#password') as HTMLInputElement).type).toBe('password');
    expect(element.querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Login');
  });

  it('does not call the API when the form is invalid', async () => {
    type('#login', 'not-an-email');
    submit();
    await fixture.whenStable();
    http.expectNone('/api/login');
    expect(element.textContent).toContain('Enter a valid e-mail.');
    expect(element.textContent).toContain('The password is required.');
  });

  it('a correct login saves the token and opens the todo list', async () => {
    const router = TestBed.inject(Router);
    type('#login', 'mail@gmail.com');
    type('#password', 'bingo');
    submit();
    http.expectOne('/api/login').flush({ id: 1, login: 'mail@gmail.com', token: 'ffo33dde' });
    await fixture.whenStable();

    expect(localStorage.getItem('token')).toBe('ffo33dde');
    expect(router.url).toBe('/todos');
  });

  it('a wrong password shows an error and saves no token', async () => {
    type('#login', 'mail@gmail.com');
    type('#password', 'wrong');
    submit();
    http.expectOne('/api/login').flush({}, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Incorrect login or password.');
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('"Visit as guest" signs in without a password and opens the list', async () => {
    const router = TestBed.inject(Router);
    const guest = Array.from(element.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Visit as guest',
    );
    expect(guest).toBeTruthy();
    guest!.click();

    http.expectOne('/api/login/guest').flush({ id: 2, login: 'guest@todo.app', token: 'guest7f3a9c' });
    await fixture.whenStable();

    expect(localStorage.getItem('token')).toBe('guest7f3a9c');
    expect(router.url).toBe('/todos');
  });
});
