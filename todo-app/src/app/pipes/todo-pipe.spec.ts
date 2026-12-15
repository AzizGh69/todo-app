import { Todo } from '../models/todo';
import { TodoPipe } from './todo-pipe';

const now = new Date('2026-12-15T12:00:00Z');
const todo = (end: string, done = false) =>
  ({ id: 1, name: 't', description: '', creation_date: now, end_date: new Date(end), done }) as Todo;

describe('TodoPipe', () => {
  const pipe = new TodoPipe();

  it('is true when the end date is less than 2 days away', () => {
    expect(pipe.transform(todo('2026-12-16T12:00:00Z'), 2, now)).toBe(true);
  });

  it('is true when the end date is already past', () => {
    expect(pipe.transform(todo('2026-12-01T00:00:00Z'), 2, now)).toBe(true);
  });

  it('is false when the end date is 2 days away or more', () => {
    expect(pipe.transform(todo('2026-12-17T12:00:00Z'), 2, now)).toBe(false);
    expect(pipe.transform(todo('2026-12-30T00:00:00Z'), 2, now)).toBe(false);
  });

  it('is false for a done todo', () => {
    expect(pipe.transform(todo('2026-12-16T00:00:00Z', true), 2, now)).toBe(false);
  });
});
