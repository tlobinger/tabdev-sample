import { describe, expect, it } from "vitest";
import {
  MAX_TITLE_LENGTH,
  addTodo,
  cleanTitle,
  clearDone,
  filterTodos,
  itemsLeftLabel,
  nextId,
  parseTodos,
  removeTodo,
  renameTodo,
  serializeTodos,
  toggleTodo,
  type Todo,
} from "./todos";

const sample: Todo[] = [
  { id: 1, title: "Buy milk", done: false },
  { id: 2, title: "Write tests", done: true },
  { id: 3, title: "Water plants", done: false },
];

describe("cleanTitle", () => {
  it("trims and collapses whitespace", () => {
    expect(cleanTitle("  buy \t  bread \n")).toBe("buy bread");
  });

  it("rejects an empty or blank title", () => {
    expect(cleanTitle("")).toBeNull();
    expect(cleanTitle("   ")).toBeNull();
  });

  it("accepts the longest allowed title and rejects one longer", () => {
    expect(cleanTitle("a".repeat(MAX_TITLE_LENGTH))).toHaveLength(MAX_TITLE_LENGTH);
    expect(cleanTitle("a".repeat(MAX_TITLE_LENGTH + 1))).toBeNull();
  });
});

describe("nextId", () => {
  it("starts at 1 for an empty list", () => {
    expect(nextId([])).toBe(1);
  });

  it("is one more than the largest id, even after removals", () => {
    expect(nextId(removeTodo(sample, 2))).toBe(4);
  });
});

describe("addTodo", () => {
  it("appends a new open todo with the cleaned title", () => {
    const todos = addTodo(sample, "  Call   mum ");
    expect(todos.at(-1)).toEqual({ id: 4, title: "Call mum", done: false });
    expect(todos).toHaveLength(4);
  });

  it("ignores a blank title", () => {
    expect(addTodo(sample, "  ")).toEqual(sample);
  });

  it("does not change the list it was given", () => {
    const before = structuredClone(sample);
    addTodo(sample, "New");
    expect(sample).toEqual(before);
  });
});

describe("toggleTodo", () => {
  it("flips done for the matching todo only", () => {
    const todos = toggleTodo(sample, 1);
    expect(todos[0]?.done).toBe(true);
    expect(todos.slice(1)).toEqual(sample.slice(1));
  });

  it("twice gives the original list back", () => {
    expect(toggleTodo(toggleTodo(sample, 2), 2)).toEqual(sample);
  });

  it("leaves the list as it was for an unknown id", () => {
    expect(toggleTodo(sample, 99)).toEqual(sample);
  });
});

describe("renameTodo", () => {
  it("renames the matching todo", () => {
    expect(renameTodo(sample, 3, " Water the plants ")[2]?.title).toBe("Water the plants");
  });

  it("keeps the old title when the new one is blank", () => {
    expect(renameTodo(sample, 3, "")).toEqual(sample);
  });
});

describe("removeTodo and clearDone", () => {
  it("removes the todo with the id", () => {
    expect(removeTodo(sample, 1).map((todo) => todo.id)).toEqual([2, 3]);
  });

  it("clears only the done todos", () => {
    expect(clearDone(sample).map((todo) => todo.id)).toEqual([1, 3]);
  });
});

describe("filterTodos", () => {
  it("shows everything, only open or only done todos", () => {
    expect(filterTodos(sample, "all")).toHaveLength(3);
    expect(filterTodos(sample, "active").map((todo) => todo.id)).toEqual([1, 3]);
    expect(filterTodos(sample, "done").map((todo) => todo.id)).toEqual([2]);
  });
});

describe("itemsLeftLabel", () => {
  it("counts open todos with the right plural", () => {
    expect(itemsLeftLabel(sample)).toBe("2 items left");
    expect(itemsLeftLabel(toggleTodo(sample, 1))).toBe("1 item left");
    expect(itemsLeftLabel([])).toBe("0 items left");
  });
});

describe("parseTodos and serializeTodos", () => {
  it("round-trips a list", () => {
    expect(parseTodos(serializeTodos(sample))).toEqual(sample);
  });

  it("gives an empty list for nothing saved or broken JSON", () => {
    expect(parseTodos(null)).toEqual([]);
    expect(parseTodos("{not json")).toEqual([]);
    expect(parseTodos('{"id":1}')).toEqual([]);
  });

  it("drops entries that are not valid todos and keeps the rest", () => {
    const saved = JSON.stringify([
      { id: 1, title: "ok", done: false },
      { id: "2", title: "id is a string", done: false },
      { id: 3, title: "   ", done: false },
      { id: 4, title: "done is missing" },
      { id: 1, title: "duplicate id", done: true },
      null,
      { id: 5, title: " also ok ", done: true },
    ]);
    expect(parseTodos(saved)).toEqual([
      { id: 1, title: "ok", done: false },
      { id: 5, title: "also ok", done: true },
    ]);
  });
});
