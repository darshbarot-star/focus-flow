const $ = (selector) => document.querySelector(selector);
const taskList = $("#task-list");
const taskInput = $("#task-input");
const taskForm = $("#task-form");
const timerEl = $("#timer");
const progressBar = $("#progress-bar");

let tasks = JSON.parse(localStorage.getItem("focus-flow-tasks") || "[]");
let remaining = 25 * 60;
let duration = 25 * 60;
let timerId = null;

const defaults = [
  { id: "1", name: "Plan the day", done: true },
  { id: "2", name: "Finish project proposal", done: false },
  { id: "3", name: "Review team notes", done: false },
];

if (!tasks.length) tasks = defaults;

function saveTasks() {
  localStorage.setItem("focus-flow-tasks", JSON.stringify(tasks));
}

function renderTasks() {
  $("#task-count").textContent = tasks.filter((task) => !task.done).length;
  if (!tasks.length) {
    taskList.innerHTML = '<div class="empty-state">A clear list. A clear mind.</div>';
    return;
  }
  taskList.innerHTML = tasks.map((task) => `
    <div class="task-item ${task.done ? "done" : ""}" data-id="${task.id}">
      <button class="task-check" type="button" aria-label="${task.done ? "Mark incomplete" : "Complete task"}"></button>
      <span class="task-name">${escapeHtml(task.name)}</span>
      <button class="task-delete" type="button" aria-label="Delete task">×</button>
    </div>
  `).join("");
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function renderTimer() {
  timerEl.textContent = formatTime(remaining);
  progressBar.style.width = `${((duration - remaining) / duration) * 100}%`;
  document.title = timerId ? `${formatTime(remaining)} — Focus Flow` : "Focus Flow";
}

function startTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    $("#start-timer span").textContent = "Resume";
    $("#start-timer").querySelector("svg").innerHTML = '<path d="m8 5 11 7-11 7V5Z"/>';
  } else {
    timerId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(timerId);
        timerId = null;
        remaining = duration;
        $("#start-timer span").textContent = "Start";
      }
      renderTimer();
    }, 1000);
    $("#start-timer span").textContent = "Pause";
    $("#start-timer").querySelector("svg").innerHTML = '<path d="M7 5h4v14H7zm6 0h4v14h-4z"/>';
  }
  renderTimer();
}

$("#start-timer").addEventListener("click", startTimer);
$("#quick-focus").addEventListener("click", () => {
  document.querySelector(".focus-card").scrollIntoView({ behavior: "smooth", block: "center" });
  if (!timerId) startTimer();
});
$("#reset-timer").addEventListener("click", () => {
  if (timerId) clearInterval(timerId);
  timerId = null;
  remaining = duration;
  $("#start-timer span").textContent = "Start";
  renderTimer();
});
$("#skip-timer").addEventListener("click", () => {
  remaining = duration;
  renderTimer();
});

$("#add-task").addEventListener("click", () => {
  taskForm.hidden = !taskForm.hidden;
  if (!taskForm.hidden) taskInput.focus();
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = taskInput.value.trim();
  if (!name) return;
  tasks.unshift({ id: String(Date.now()), name, done: false });
  taskInput.value = "";
  taskForm.hidden = true;
  saveTasks();
  renderTasks();
});

taskList.addEventListener("click", (event) => {
  const item = event.target.closest(".task-item");
  if (!item) return;
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;
  if (event.target.classList.contains("task-check")) {
    task.done = !task.done;
  } else if (event.target.classList.contains("task-delete")) {
    tasks = tasks.filter((entry) => entry.id !== task.id);
  } else {
    return;
  }
  saveTasks();
  renderTasks();
});

document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item[data-view]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    ["today", "tasks", "insights"].forEach((view) => {
      $(`#${view}-view`).hidden = view !== button.dataset.view;
    });
  });
});

document.querySelectorAll("[data-go-today]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector('[data-view="today"]').click();
  });
});

$("#theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("focus-flow-theme", document.body.classList.contains("dark") ? "dark" : "light");
});

$("#sound-toggle").addEventListener("click", (event) => {
  event.currentTarget.classList.toggle("active");
  event.currentTarget.style.color = event.currentTarget.classList.contains("active") ? "var(--accent-deep)" : "";
});

function setGreeting() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  $("#greeting").textContent = greeting;
  $("#date-label").textContent = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

if (localStorage.getItem("focus-flow-theme") === "dark") document.body.classList.add("dark");
setGreeting();
renderTasks();
renderTimer();
