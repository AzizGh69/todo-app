import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Todo } from '../../models/todo';
import { TodoList } from './todo-list';

const todos: Todo[] = [
  { id: 1, name: 'IT', description: 'mail', creation_date: new Date(), end_date: new Date('2099-01-01'), done: true },
  { id: 2, name: 'Designers', description: '', creation_date: new Date(), end_date: new Date('2099-01-01'), done: false },
];

describe('TodoList', () => {
  let fixture: ComponentFixture<TodoList>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TodoList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoList);
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/todos').flush(todos);
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    http.verify();
  });

  const rows = () => Array.from(element.querySelectorAll<HTMLElement>('.todo-row'));

  it('shows one row per todo with the details, update and delete icons (Figure 2)', () => {
    expect(rows().map((r) => r.querySelector('.name')?.textContent?.trim())).toEqual(['IT', 'Designers']);
    const icons = Array.from(rows()[0].querySelectorAll('.actions svg')).map((svg) => svg.getAttribute('data-icon'));
    expect(icons).toEqual(['list', 'pen-to-square', 'trash']);
  });

  it('shows a green check badge for a done todo and a red X otherwise', () => {
    expect(rows()[0].querySelector('.status')?.classList).toContain('done');
    expect(rows()[0].querySelector('.status svg')?.getAttribute('data-icon')).toBe('check');
    expect(rows()[1].querySelector('.status')?.classList).not.toContain('done');
    expect(rows()[1].querySelector('.status svg')?.getAttribute('data-icon')).toBe('x');
  });

  it('clicking the badge ticks the todo as done', async () => {
    (rows()[1].querySelector('.status') as HTMLButtonElement).click();

    const req = http.expectOne('/api/todos/2');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.done).toBe(true);
    req.flush({ ...todos[1], done: true });
    await fixture.whenStable();

    expect(rows()[1].querySelector('.status')?.classList).toContain('done');
  });

  it('the details icon opens todo-detail with the selected todo', async () => {
    (rows()[1].querySelector('[title="Details"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(element.querySelector('app-todo-detail .name')?.textContent).toBe('Designers');
  });

  it('the update icon opens update-todo', async () => {
    (rows()[0].querySelector('[title="Update"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(element.querySelector('app-update-todo h2')?.textContent).toBe('Update task');
  });

  it('deleteTodo removes the todo after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    (rows()[0].querySelector('[title="Delete"]') as HTMLButtonElement).click();

    const req = http.expectOne('/api/todos/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(todos[0]);
    await fixture.whenStable();
    expect(rows().length).toBe(1);
  });

  it('nothing is deleted when the confirmation is cancelled', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    (rows()[0].querySelector('[title="Delete"]') as HTMLButtonElement).click();
    http.expectNone('/api/todos/1');
  });

  it('opens the New task form when openNew is true', async () => {
    fixture.componentRef.setInput('openNew', true);
    await fixture.whenStable();
    expect(element.querySelector('app-todo-template-driven-form h2')?.textContent).toBe('New task');
  });
});

describe('TodoList (backend down)', () => {
  it('shows an error message with a Retry button', async () => {
    await TestBed.configureTestingModule({
      imports: [TodoList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(TodoList);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne('/api/todos')
      .flush('down', { status: 504, statusText: 'Gateway Timeout' });
    await fixture.whenStable();

    const alert = (fixture.nativeElement as HTMLElement).querySelector('.alert-danger');
    expect(alert?.textContent).toContain('Could not load the todos');
    expect(alert?.querySelector('button')?.textContent?.trim()).toBe('Retry');
  });
});

describe('TodoList (directive and pipe)', () => {
  it('gives a red border to a todo due in less than 2 days and a shadow on hover', async () => {
    await TestBed.configureTestingModule({
      imports: [TodoList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(TodoList);
    fixture.detectChanges();
    const soon = new Date(Date.now() + 24 * 60 * 60 * 1000);
    TestBed.inject(HttpTestingController)
      .expectOne('/api/todos')
      .flush([
        { id: 1, name: 'soon', description: '', creation_date: new Date(), end_date: soon, done: false },
        { id: 2, name: 'later', description: '', creation_date: new Date(), end_date: new Date('2099-01-01'), done: false },
      ]);
    await fixture.whenStable();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.todo-row');
    expect(rows[0].classList).toContain('due-soon');
    expect(rows[1].classList).not.toContain('due-soon');

    rows[1].dispatchEvent(new MouseEvent('mouseenter'));
    expect(rows[1].style.boxShadow).toContain('6px 6px');
  });
});
