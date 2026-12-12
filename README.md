# Interactive To-Do List with LocalStorage

Add, complete, delete and filter tasks; everything persists across page reloads.

## Features
- Add tasks with the Add button or the Enter key (empty text is rejected)
- Mark tasks complete with a checkbox (line-through styling) and delete them
- Filters: All / Active / Done, a "tasks left" counter, and Clear completed
- Data survives reload; corrupted storage falls back to an empty list

## How data is saved and loaded
All tasks live in one array, `tasks`, of objects like `{ id, text, done }`.
After every change (add, toggle, delete, clear) the app calls `save()`, which stores
`JSON.stringify(tasks)` under the `"tasks"` key in `localStorage`. On start-up `load()` reads that
key and runs `JSON.parse` inside a `try/catch`; it validates the result is an array of well-formed
tasks and returns `[]` otherwise, so bad data never breaks the page. `render()` then rebuilds the
list from the array. User text is inserted with `textContent`, never `innerHTML`.

## Run
Open `index.html` (or use VS Code Live Server).
