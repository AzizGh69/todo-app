import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Todo } from '../../models/todo';
import { TodoTemplateDrivenForm } from './todo-template-driven-form';

describe('TodoTemplateDrivenForm', () => {
  let fixture: ComponentFixture<TodoTemplateDrivenForm>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TodoTemplateDrivenForm],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(TodoTemplateDrivenForm);
    await fixture.whenStable();
    element = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function type(selector: string, value: string): void {
    const field = element.querySelector(selector) as HTMLInputElement;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }

  const submit = () => (element.querySelector('button[type="submit"]') as HTMLButtonElement).click();

  it('shows the New task form with Title, Date, Description and Add (Figure 4)', () => {
    expect(element.querySelector('h2')?.textContent).toBe('New task');
    const labels = Array.from(element.querySelectorAll('label')).map((l) => l.textContent?.trim());
    expect(labels).toEqual(['Title', 'Date', 'Description']);
    expect(element.querySelector('button[type="submit"]')?.textContent?.trim()).toBe('Add');
  });

  it('does not send anything while the title and date are empty', async () => {
    submit();
    await fixture.whenStable();
    http.expectNone('/api/todos');
    expect(element.querySelectorAll('.form-error').length).toBe(2);
  });

  it('Add posts the new todo and emits the created todo', async () => {
    const added: Todo[] = [];
    fixture.componentInstance.added.subscribe((t) => added.push(t));

    type('#new-name', ' Meeting ');
    type('#new-date', '2026-12-20');
    type('#new-description', 'Team meeting');
    await fixture.whenStable();
    submit();

    const req = http.expectOne('/api/todos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      name: 'Meeting',
      description: 'Team meeting',
      end_date: new Date('2026-12-20'),
    });
    req.flush({ id: 9, name: 'Meeting', done: false });
    expect(added[0].id).toBe(9);
  });
});
