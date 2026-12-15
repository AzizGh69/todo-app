import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Todo, toDateInputValue } from '../../models/todo';
import { TodoService } from '../../services/todo.service';

/** "Update task" modal: same form as "New task", filled with the chosen todo; child of todo-list. */
@Component({
  imports: [FormsModule],
  selector: 'app-update-todo',
  styleUrl: './update-todo.css',
  templateUrl: './update-todo.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class UpdateTodo implements OnInit {
  private todoService = inject(TodoService);

  /** Todo chosen in todo-list. */
  todo = input.required<Todo>();
  /** Sends the saved todo to the parent. */
  updated = output<Todo>();
  closed = output<void>();

  name = '';
  endDate = '';
  description = '';

  saving = signal(false);
  error = signal('');

  /** The form starts with the details of the chosen todo. */
  ngOnInit(): void {
    const todo = this.todo();
    this.name = todo.name;
    this.endDate = toDateInputValue(todo.end_date);
    this.description = todo.description;
  }

  /** "Update" button: saves through TodoService.updateTodo. */
  updateTodo(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set('');
    this.todoService
      .updateTodo({
        ...this.todo(),
        name: this.name.trim(),
        description: this.description.trim(),
        end_date: new Date(this.endDate),
      })
      .subscribe({
        next: (todo) => {
          this.saving.set(false);
          this.updated.emit(todo);
        },
        error: () => {
          this.saving.set(false);
          this.error.set('Could not update the task.');
        },
      });
  }
}
