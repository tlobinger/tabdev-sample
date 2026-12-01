// The page: renders what the functions in todos.ts return and saves the list in localStorage. No rules live here.
import "./style.css";
import {
  addTodo,
  clearDone,
  filterTodos,
  itemsLeftLabel,
  parseTodos,
  removeTodo,
  renameTodo,
  serializeTodos,
  toggleTodo,
  type Filter,
  type Todo,
} from "./todos";

const STORAGE_KEY = "tabdev-sample.todos";

const form = document.querySelector<HTMLFormElement>("#new-todo")!;
const input = document.querySelector<HTMLInputElement>("#new-title")!;
const list = document.querySelector<HTMLUListElement>("#list")!;
const left = document.querySelector<HTMLElement>("#left")!;
const filters = document.querySelectorAll<HTMLButtonElement>("[data-filter]");
const clear = document.querySelector<HTMLButtonElement>("#clear-done")!;

let todos: Todo[] = parseTodos(localStorage.getItem(STORAGE_KEY));
let filter: Filter = "all";

function update(next: Todo[]): void {
  todos = next;
  localStorage.setItem(STORAGE_KEY, serializeTodos(todos));
  render();
}

function render(): void {
  list.replaceChildren(
    ...filterTodos(todos, filter).map((todo) => {
      const item = document.createElement("li");
      item.classList.toggle("done", todo.done);

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = todo.done;
      check.ariaLabel = `Mark "${todo.title}" as ${todo.done ? "not done" : "done"}`;
      check.addEventListener("change", () => update(toggleTodo(todos, todo.id)));

      const title = document.createElement("span");
      title.textContent = todo.title;
      title.title = "Double-click to rename";
      title.addEventListener("dblclick", () => {
        const renamed = prompt("Rename", todo.title);
        if (renamed !== null) update(renameTodo(todos, todo.id, renamed));
      });

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "×";
      remove.ariaLabel = `Delete "${todo.title}"`;
      remove.addEventListener("click", () => update(removeTodo(todos, todo.id)));

      item.append(check, title, remove);
      return item;
    }),
  );
  left.textContent = itemsLeftLabel(todos);
  clear.hidden = !todos.some((todo) => todo.done);
  for (const button of filters) button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  update(addTodo(todos, input.value));
  input.value = "";
});

for (const button of filters) {
  button.addEventListener("click", () => {
    filter = button.dataset.filter as Filter;
    render();
  });
}

clear.addEventListener("click", () => update(clearDone(todos)));

render();
