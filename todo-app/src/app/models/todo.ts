/** A task, as stored in the MongoDB "todos" collection. */
export interface Todo {
  id: number;
  name: string;
  description: string;
  creation_date: Date;
  end_date: Date;
  done: boolean;
}

/** Fields sent to create a todo (id and creation_date are set by the backend). */
export type NewTodo = Pick<Todo, 'name' | 'description' | 'end_date'>;

/** Date as 'yyyy-MM-dd' for an <input type="date"> ('' when there is no date). */
export function toDateInputValue(date: Date | string | null | undefined): string {
  if (!date) {
    return '';
  }
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? '' : value.toISOString().slice(0, 10);
}
