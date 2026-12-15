import { DatePipe } from '@angular/common';
import { Component, inject, input, output, signal } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { Todo } from '../../models/todo';
import { TodoService } from '../../services/todo.service';

/** Modal with the details of a todo; child of todo-list. */
@Component({
  imports: [DatePipe, FontAwesomeModule],
  selector: 'app-todo-detail',
  styleUrl: './todo-detail.css',
  templateUrl: './todo-detail.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class TodoDetail {
  private todoService = inject(TodoService);

  /** Todo received from the parent (todo-list). */
  todo = input.required<Todo>();
  /** Sends the saved todo back to the parent. */
  todoChange = output<Todo>();
  closed = output<void>();

  faCheck = faCheck;
  saving = signal(false);
  error = signal('');

  /** Switches done / not done. */
  toggleDone(): void {
    this.updateTodo({ ...this.todo(), done: !this.todo().done });
  }

  /** Saves the todo through TodoService.updateTodo. */
  updateTodo(todo: Todo): void {
    this.saving.set(true);
    this.error.set('');
    this.todoService.updateTodo(todo).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.todoChange.emit(saved);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save the change.');
      },
    });
  }
}
