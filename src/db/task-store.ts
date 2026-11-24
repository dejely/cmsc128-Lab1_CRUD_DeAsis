import { deleteTodo as deleteLocalTodo } from "./database";
import type { Todo } from "./todo";

export { addTodo, getTodos, restoreTodo, updateTodo } from "./database";
export { syncNow } from "./sync";

export async function deleteTodo(todo: Todo): Promise<Todo> {
  await deleteLocalTodo(todo.id);
  return todo;
}
