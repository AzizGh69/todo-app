import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { NewTodo, Todo } from '../models/todo';

@Service()
export class TodoService {
  private httpClient = inject(HttpClient);
  /** Relative URL: the dev server proxies /api to http://localhost:3000 (src/proxy.config.json). */
  private apiUrl = '/api/todos';

  /** All todos from the database. */
  getTodos(): Observable<Todo[]> {
    return this.httpClient.get<Todo[]>(this.apiUrl);
  }

  /** One todo by its id. */
  getTodoById(id: number): Observable<Todo> {
    return this.httpClient.get<Todo>(`${this.apiUrl}/${id}`);
  }

  /** Creates a todo; the backend gives it its id and creation date. */
  addTodo(todo: NewTodo): Observable<Todo> {
    return this.httpClient.post<Todo>(this.apiUrl, todo);
  }

  /** Saves the changes of a todo and returns the updated todo. */
  updateTodo(todo: Todo): Observable<Todo> {
    const { name, description, end_date, done } = todo;
    return this.httpClient.put<Todo>(`${this.apiUrl}/${todo.id}`, { name, description, end_date, done });
  }

  /** Deletes a todo from the database. */
  deleteTodo(todo: Todo): Observable<Todo> {
    return this.httpClient.delete<Todo>(`${this.apiUrl}/${todo.id}`);
  }
}
