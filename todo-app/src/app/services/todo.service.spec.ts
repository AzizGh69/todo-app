import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Todo } from '../models/todo';
import { TodoService } from './todo.service';

const todo: Todo = {
  id: 2,
  name: 'prepare presentation',
  description: "create slides for Monday's meeting",
  creation_date: new Date('2026-11-27'),
  end_date: new Date('2026-12-05'),
  done: false,
};

describe('TodoService', () => {
  let service: TodoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TodoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('getTodos sends GET /api/todos', () => {
    let result: Todo[] = [];
    service.getTodos().subscribe((todos) => (result = todos));

    const req = http.expectOne('/api/todos');
    expect(req.request.method).toBe('GET');
    req.flush([todo]);
    expect(result).toEqual([todo]);
  });

  it('getTodoById sends GET /api/todos/:id', () => {
    let name = '';
    service.getTodoById(2).subscribe((t) => (name = t.name));

    const req = http.expectOne('/api/todos/2');
    expect(req.request.method).toBe('GET');
    req.flush(todo);
    expect(name).toBe('prepare presentation');
  });

  it('addTodo sends POST /api/todos with the new todo', () => {
    const newTodo = { name: 'new', description: 'desc', end_date: new Date('2026-12-20') };
    service.addTodo(newTodo).subscribe();

    const req = http.expectOne('/api/todos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newTodo);
    req.flush({ ...todo, ...newTodo, id: 9 });
  });

  it('updateTodo sends PUT /api/todos/:id with the editable fields only', () => {
    service.updateTodo({ ...todo, done: true }).subscribe();

    const req = http.expectOne('/api/todos/2');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      name: todo.name,
      description: todo.description,
      end_date: todo.end_date,
      done: true,
    });
    req.flush({ ...todo, done: true });
  });

  it('deleteTodo sends DELETE /api/todos/:id', () => {
    service.deleteTodo(todo).subscribe();

    const req = http.expectOne('/api/todos/2');
    expect(req.request.method).toBe('DELETE');
    req.flush(todo);
  });
});
