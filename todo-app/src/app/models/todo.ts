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
