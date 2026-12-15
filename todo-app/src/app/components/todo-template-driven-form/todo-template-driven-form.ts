import { Component, inject, output, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Todo } from '../../models/todo';
import { TodoService } from '../../services/todo.service';

/** "New task" modal with a template-driven form; child of todo-list. */
@Component({
  imports: [FormsModule],
  selector: 'app-todo-template-driven-form',
  styleUrl: './todo-template-driven-form.css',
  templateUrl: './todo-template-driven-form.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class TodoTemplateDrivenForm {
  private todoService = inject(TodoService);

  /** Sends the created todo to the parent. */
  added = output<Todo>();
  closed = output<void>();

  // Form model, bound with [(ngModel)]
  name = '';
  endDate = '';
  description = '';

  saving = signal(false);
  error = signal('');

  /** "Add" button: creates the todo through TodoService.addTodo. */
  addTodo(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set('');
    this.todoService
      .addTodo({ name: this.name.trim(), description: this.description.trim(), end_date: new Date(this.endDate) })
      .subscribe({
        next: (todo) => {
          this.saving.set(false);
          form.resetForm();
          this.added.emit(todo);
        },
        error: () => {
          this.saving.set(false);
          this.error.set('Could not add the task.');
        },
      });
  }
}
