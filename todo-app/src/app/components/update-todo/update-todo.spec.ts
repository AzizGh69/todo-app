import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Todo } from '../../models/todo';
import { UpdateTodo } from './update-todo';

const todo: Todo = {
  id: 4,
  name: 'IT',
  description: 'Send an e-mail to update the IT team',
  creation_date: new Date('2026-11-10'),
  end_date: new Date('2026-11-16'),
  done: true,
};

describe('UpdateTodo', () => {
  let fixture: ComponentFixture<UpdateTodo>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpdateTodo],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateTodo);
    fixture.componentRef.setInput('todo', todo);
    await fixture.whenStable();
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const field = (selector: string) => element.querySelector(selector) as HTMLInputElement;

  it('starts with the details of the chosen todo (Figure 5)', () => {
    expect(element.querySelector('h2')?.textContent).toBe('Update task');
    expect(field('#update-name').value).toBe('IT');
    expect(field('#update-date').value).toBe('2026-11-16');
    expect(field('#update-description').value).toBe('Send an e-mail to update the IT team');
  });

  it('Update sends PUT with the edited fields and keeps done', async () => {
    const updated: Todo[] = [];
    fixture.componentInstance.updated.subscribe((t) => updated.push(t));

    field('#update-name').value = 'IT support';
    field('#update-name').dispatchEvent(new Event('input'));
    await fixture.whenStable();
    (element.querySelector('button[type="submit"]') as HTMLButtonElement).click();

    const req = http.expectOne('/api/todos/4');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      name: 'IT support',
      description: todo.description,
      end_date: new Date('2026-11-16'),
      done: true,
    });
    req.flush({ ...todo, name: 'IT support' });
    expect(updated[0].name).toBe('IT support');
  });
});
