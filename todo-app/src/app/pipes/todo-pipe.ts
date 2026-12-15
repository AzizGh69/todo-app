import { Pipe, PipeTransform } from '@angular/core';
import { Todo } from '../models/todo';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/**
 * true when the end date of a not-done todo is less than `days` days away
 * (past dates included). Used to show a red border: [class.due-soon]="todo | todo".
 */
@Pipe({
  name: 'todo',
})
export class TodoPipe implements PipeTransform {
  transform(todo: Todo, days = 2, now: Date = new Date()): boolean {
    if (todo.done || !todo.end_date) {
      return false;
    }
    const timeLeft = new Date(todo.end_date).getTime() - now.getTime();
    return timeLeft < days * DAY_IN_MS;
  }
}
