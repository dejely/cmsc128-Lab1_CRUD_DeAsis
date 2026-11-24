import { ApiError, apiRequest, syncTodos, type ServerTodo } from "@/services/api";
import type { Todo } from "./todo";

export async function getTodos(): Promise<Todo[]> {
  const { todos } = await apiRequest<{ todos: ServerTodo[] }>("/todos");
  return todos;
}

// Keep the create ID on retry when the response was lost after a successful write.
let pendingCreate: { payload: string; clientId: string } | undefined;

export async function addTodo(
  title: string,
  dueDate: string,
  priority: Todo["priority"],
  category: Todo["category"],
) {
  const fields = { title, dueDate, priority, category };
  const payload = JSON.stringify(fields);
  if (!pendingCreate || pendingCreate.payload !== payload) {
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    const clientId = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
    pendingCreate = { payload, clientId };
  }

  const attempt = pendingCreate;
  try {
    await apiRequest("/todos", {
      method: "POST",
      body: JSON.stringify({ ...fields, clientId: attempt.clientId }),
    });
  } catch (error) {
    if (!(error instanceof ApiError) || error.status === 0 || error.status >= 500) throw error;
    if (pendingCreate === attempt) pendingCreate = undefined;
    throw error;
  }
  if (pendingCreate === attempt) pendingCreate = undefined;
}

export async function updateTodo(id: number, title: string) {
  const { conflict } = await apiRequest<{ conflict: boolean }>(`/todos/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ title }),
  });
  if (conflict) throw new Error("This task changed. Refresh the list and try again.");
}

export async function deleteTodo(todo: Todo): Promise<Todo> {
  const { todo: deleted, conflict } = await apiRequest<{ todo: ServerTodo; conflict: boolean }>(
    `/todos/${todo.id}`, { method: "DELETE" },
  );
  if (conflict) throw new Error("This task changed. Refresh the list and try again.");
  return deleted;
}

export async function restoreTodo(todo: Todo) {
  // Use the deletion timestamp so undo retries share one operation ID and
  // a newer edit on another device takes precedence.
  if (!("deletedAt" in todo) || typeof todo.deletedAt !== "string") {
    throw new Error("The deletion could not be confirmed.");
  }

  const { id, title, completed, dueDate, priority, category, deletedAt } = todo;
  const { results: [result] } = await syncTodos([{
    operationId: `web-undo:${id}:${deletedAt}`,
    serverId: id,
    type: "update",
    payload: { title, completed, dueDate, priority, category },
    updatedAt: new Date(Date.parse(deletedAt) + 1).toISOString(),
  }]);

  if (!result?.ok || !result.applied) {
    throw new Error("This task could not be restored. Refresh the list to see its latest state.");
  }
}

export async function syncNow() {}
