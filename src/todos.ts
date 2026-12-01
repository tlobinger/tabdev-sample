// The todo list's rules, as pure functions: each takes a list and returns a new one, so the page only renders
// what these return and the tests need no browser.

export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

export type Filter = "all" | "active" | "done";

export const MAX_TITLE_LENGTH = 200;

/** Trims a title and collapses inner runs of whitespace; returns null when nothing is left or it is too long. */
export function cleanTitle(title: string): string | null {
  const cleaned = title.trim().replace(/\s+/g, " ");
  if (cleaned === "" || cleaned.length > MAX_TITLE_LENGTH) return null;
  return cleaned;
}

/** The next free id: one more than the largest id in the list. */
export function nextId(todos: readonly Todo[]): number {
  return todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
}

/** Adds a todo at the end, or returns the list unchanged when the title is empty or too long. */
export function addTodo(todos: readonly Todo[], title: string): Todo[] {
  const cleaned = cleanTitle(title);
  if (cleaned === null) return [...todos];
  return [...todos, { id: nextId(todos), title: cleaned, done: false }];
}

export function toggleTodo(todos: readonly Todo[], id: number): Todo[] {
  return todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo));
}

/** Renames a todo; an empty or too long title leaves it as it was. */
export function renameTodo(todos: readonly Todo[], id: number, title: string): Todo[] {
  const cleaned = cleanTitle(title);
  if (cleaned === null) return [...todos];
  return todos.map((todo) => (todo.id === id ? { ...todo, title: cleaned } : todo));
}

export function removeTodo(todos: readonly Todo[], id: number): Todo[] {
  return todos.filter((todo) => todo.id !== id);
}

export function clearDone(todos: readonly Todo[]): Todo[] {
  return todos.filter((todo) => !todo.done);
}

export function filterTodos(todos: readonly Todo[], filter: Filter): Todo[] {
  if (filter === "active") return todos.filter((todo) => !todo.done);
  if (filter === "done") return todos.filter((todo) => todo.done);
  return [...todos];
}

/** The footer's line, e.g. "1 item left" or "3 items left". */
export function itemsLeftLabel(todos: readonly Todo[]): string {
  const left = todos.filter((todo) => !todo.done).length;
  return `${left} ${left === 1 ? "item" : "items"} left`;
}

/** Reads a saved list back. Anything that is not a valid list (old formats, hand edits) gives an empty list. */
export function parseTodos(saved: string | null): Todo[] {
  if (saved === null) return [];
  let data: unknown;
  try {
    data = JSON.parse(saved);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const todos: Todo[] = [];
  const seen = new Set<number>();
  for (const item of data) {
    if (typeof item !== "object" || item === null) continue;
    const { id, title, done } = item as Record<string, unknown>;
    if (!Number.isInteger(id) || seen.has(id as number) || typeof title !== "string" || typeof done !== "boolean") continue;
    const cleaned = cleanTitle(title);
    if (cleaned === null) continue;
    seen.add(id as number);
    todos.push({ id: id as number, title: cleaned, done });
  }
  return todos;
}

export function serializeTodos(todos: readonly Todo[]): string {
  return JSON.stringify(todos);
}
