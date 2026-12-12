// To-Do List: DOM manipulation, events and localStorage persistence.

var STORAGE_KEY = "tasks";

var form = document.getElementById("form");
var input = document.getElementById("text");
var list = document.getElementById("list");
var emptyMsg = document.getElementById("empty");
var countEl = document.getElementById("count");
var clearBtn = document.getElementById("clear");
var filtersEl = document.getElementById("filters");

// ---- State (single source of truth) ----
var tasks = load();
var filter = "all"; // "all" | "active" | "done"

// ---- Storage ----
function load() {
  try {
    var data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(data)) return [];
    // Keep only well-formed tasks so corrupted data can't break rendering.
    return data.filter(function (t) {
      return t && typeof t.id === "number" && typeof t.text === "string";
    }).map(function (t) {
      return { id: t.id, text: t.text, done: t.done === true };
    });
  } catch (e) {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    // Storage full or blocked: the app keeps working in memory.
  }
}

// ---- Render: rebuild the list from the array ----
function render() {
  list.innerHTML = ""; // clearing only; user text is never put in innerHTML

  var visible = tasks.filter(function (t) {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  visible.forEach(function (t) {
    var li = document.createElement("li");
    li.dataset.id = t.id;
    if (t.done) li.className = "done";

    var box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    box.dataset.action = "toggle";
    box.setAttribute("aria-label", "Mark complete");

    var label = document.createElement("span");
    label.textContent = t.text; // safe against injected HTML

    var del = document.createElement("button");
    del.type = "button";
    del.className = "delete";
    del.textContent = "Delete";
    del.dataset.action = "delete";

    li.append(box, label, del);
    list.append(li);
  });

  emptyMsg.hidden = visible.length > 0;

  var left = tasks.filter(function (t) { return !t.done; }).length;
  countEl.textContent = left + (left === 1 ? " task left" : " tasks left");

  var anyDone = tasks.some(function (t) { return t.done; });
  clearBtn.hidden = !anyDone;

  filtersEl.querySelectorAll("button").forEach(function (b) {
    b.classList.toggle("active", b.dataset.filter === filter);
  });
}

// ---- Events ----
// Submit fires on button click and on the Enter key.
form.addEventListener("submit", function (e) {
  e.preventDefault();
  var text = input.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now() + Math.floor(Math.random() * 1000), text: text, done: false });
  input.value = "";
  save();
  render();
});

// Event delegation: one listener on the list.
list.addEventListener("click", function (e) {
  var action = e.target.dataset.action;
  if (!action) return;
  var id = Number(e.target.closest("li").dataset.id);

  if (action === "delete") {
    tasks = tasks.filter(function (t) { return t.id !== id; });
  } else if (action === "toggle") {
    tasks.forEach(function (t) { if (t.id === id) t.done = !t.done; });
  }
  save();
  render();
});

filtersEl.addEventListener("click", function (e) {
  var f = e.target.dataset.filter;
  if (!f) return;
  filter = f;
  render();
});

clearBtn.addEventListener("click", function () {
  tasks = tasks.filter(function (t) { return !t.done; });
  save();
  render();
});

render();
