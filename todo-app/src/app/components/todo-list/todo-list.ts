import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck, faList, faPenToSquare, faTrash, faX } from '@fortawesome/free-solid-svg-icons';
import { Todo } from '../../models/todo';
import { TodoService } from '../../services/todo.service';
import { TodoDirective } from '../../directives/todo';
import { TodoPipe } from '../../pipes/todo-pipe';
import { TodoDetail } from '../todo-detail/todo-detail';
import { TodoTemplateDrivenForm } from '../todo-template-driven-form/todo-template-driven-form';
import { UpdateTodo } from '../update-todo/update-todo';

@Component({
  imports: [FontAwesomeModule, TodoDirective, TodoPipe, TodoDetail, TodoTemplateDrivenForm, UpdateTodo],
  selector: 'app-todo-list',
  styleUrl: './todo-list.css',
  templateUrl: './todo-list.html',
})
export class TodoList implements OnInit {
  private todoService = inject(TodoService);
  private router = inject(Router);

  /** true on /todos/new (route data): shows the "New task" modal. */
  openNew = input(false);

  faList = faList;
  faPenToSquare = faPenToSquare;
  faTrash = faTrash;
  faCheck = faCheck;
  faX = faX;

  todos = signal<Todo[]>([]);
  loading = signal(true);
  error = signal('');

  /** ids of the todos being saved by the done toggle. */
  saving = signal(new Set<number>());

  /** Todo shown in the todo-detail modal. */
  selectedTodo = signal<Todo | null>(null);
  /** Todo edited in the update-todo modal. */
  editedTodo = signal<Todo | null>(null);

  ngOnInit(): void {
    this.loadTodos();
  }

  /** Loads the list with TodoService.getTodos(). */
  loadTodos(): void {
    this.loading.set(true);
    this.error.set('');
    this.todoService.getTodos().subscribe({
      next: (todos) => {
        this.todos.set(todos);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load the todos. Is todo-services running on port 3000?');
        this.loading.set(false);
      },
    });
  }

  /** Status badge: ticks / unticks a todo directly from the list. */
  toggleDone(todo: Todo): void {
    this.saving.update((ids) => new Set(ids).add(todo.id));
    const done = () =>
      this.saving.update((ids) => {
        const next = new Set(ids);
        next.delete(todo.id);
        return next;
      });
    this.todoService.updateTodo({ ...todo, done: !todo.done }).subscribe({
      next: (saved) => {
        done();
        this.onTodoSaved(saved);
      },
      error: () => {
        done();
        this.error.set(`Could not update "${todo.name}".`);
      },
    });
  }

  /** End date already passed (shown as "Late!" instead of "Due soon"). */
  isLate(todo: Todo): boolean {
    return new Date(todo.end_date).getTime() < Date.now();
  }

  /** faList icon: opens the details modal of a todo. */
  showDetail(todo: Todo): void {
    this.selectedTodo.set(todo);
  }

  /** faPenToSquare icon: opens the update modal. */
  showUpdate(todo: Todo): void {
    this.editedTodo.set(todo);
  }

  /** faTrash icon: deletes the todo after a confirmation. */
  deleteTodo(todo: Todo): void {
    if (!confirm(`Delete "${todo.name}"?`)) {
      return;
    }
    this.todoService.deleteTodo(todo).subscribe({
      next: () => this.todos.update((todos) => todos.filter((t) => t.id !== todo.id)),
      error: () => this.error.set(`Could not delete "${todo.name}".`),
    });
  }

  /** A child modal saved a todo: replace it in the list. */
  onTodoSaved(saved: Todo): void {
    this.todos.update((todos) => todos.map((t) => (t.id === saved.id ? saved : t)));
    if (this.selectedTodo()?.id === saved.id) {
      this.selectedTodo.set(saved);
    }
  }

  onUpdated(saved: Todo): void {
    this.onTodoSaved(saved);
    this.editedTodo.set(null);
  }

  /** New todo created: add it to the list and leave /todos/new. */
  onAdded(todo: Todo): void {
    this.todos.update((todos) => [...todos, todo]);
    this.closeNew();
  }

  closeNew(): void {
    this.router.navigate(['/todos']);
  }
}
