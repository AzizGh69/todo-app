import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Todo } from '../../models/todo';
import { TodoDetail } from './todo-detail';

const todo: Todo = {
  id: 4,
  name: 'IT',
  description: 'Send an e-mail to update the IT team',
  creation_date: new Date('2026-11-10'),
  end_date: new Date('2026-11-16T12:00:00Z'),
  done: false,
};

describe('TodoDetail', () => {
  let fixture: ComponentFixture<TodoDetail>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TodoDetail],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoDetail);
    fixture.componentRef.setInput('todo', todo);
    await fixture.whenStable();
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('shows the name, the end date and the description (Figure 3)', () => {
    expect(element.querySelector('h2')?.textContent).toContain('Task details');
    expect(element.querySelector('.name')?.textContent).toBe('IT');
    expect(element.querySelector('.date')?.textContent).toContain('November 16, 2026');
    expect(element.querySelector('.description')?.textContent).toContain('update the IT team');
  });

  it('shows the check in red (not done style) when the todo is not done', () => {
    expect(element.querySelector('.done-toggle')?.classList).not.toContain('done');
  });

  it('clicking the check saves done = true and emits the saved todo', () => {
    const emitted: Todo[] = [];
    fixture.componentInstance.todoChange.subscribe((t) => emitted.push(t));

    (element.querySelector('.done-toggle') as HTMLButtonElement).click();
    const req = http.expectOne('/api/todos/4');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.done).toBe(true);
    req.flush({ ...todo, done: true });

    expect(emitted[0].done).toBe(true);
  });

  it('closes with the close button', () => {
    let closed = false;
    fixture.componentInstance.closed.subscribe(() => (closed = true));
    (element.querySelector('.comic-close') as HTMLButtonElement).click();
    expect(closed).toBe(true);
  });
});
