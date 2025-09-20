let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentEditingId = null;
let currentFilter = "all";

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Initialize app
document.addEventListener("DOMContentLoaded", function () {
  const savedTasks = localStorage.getItem("tasks");
  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
  }

  renderTasks();
  updateStats();

  // Set today's date as default
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("taskDueDate").value = today;
});

// Add task function
function addTask() {
  const title = document.getElementById("taskTitle").value.trim();
  const dueDate = document.getElementById("taskDueDate").value;
  const priority = document.getElementById("taskPriority").value;

  if (!title) {
    alert("Please enter a task title");
    return;
  }

  const task = {
    id: Date.now(),
    title: title,
    dueDate: dueDate,
    priority: priority,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);
  saveTasks();

  // Clear form
  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDueDate").value = new Date()
    .toISOString()
    .split("T")[0];
  document.getElementById("taskPriority").value = "low";

  renderTasks();
  updateStats();
}

// Render tasks
function renderTasks() {
  const tasksList = document.getElementById("tasksList");
  const filteredTasks = filterTasksByType(currentFilter);

  if (filteredTasks.length === 0) {
    tasksList.innerHTML = `
      <div class="empty-state">
        <h3>${
          currentFilter === "all"
            ? "No tasks yet"
            : `No ${currentFilter} tasks`
        }</h3>
        <p>${
          currentFilter === "all"
            ? "Add your first task above to get started!"
            : `You have no ${currentFilter} tasks at the moment.`
        }</p>
      </div>`;
    return;
  }

  tasksList.innerHTML = filteredTasks
    .map((task) => {
      const isOverdue = new Date(task.dueDate) < new Date() && !task.completed;
      const isToday = task.dueDate === new Date().toISOString().split("T")[0];

      return `
        <div class="task-item ${task.priority}-priority ${
        task.completed ? "completed" : ""
      }">
          <div class="task-header">
            <div class="task-title">${task.title}</div>
            <div class="task-actions">
              ${
                !task.completed
                  ? `<button class="action-btn complete-btn" onclick="toggleTask(${task.id})">Complete</button>`
                  : `<button class="action-btn edit-btn" onclick="toggleTask(${task.id})">Undo</button>`
              }
              <button class="action-btn edit-btn" onclick="editTask(${task.id})">Edit</button>
              <button class="action-btn delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
          </div>
          <div class="task-meta">
            <div>
              <span class="priority-badge priority-${task.priority}">${task.priority} priority</span>
              ${
                isOverdue
                  ? '<span style="color: #ff4757; font-weight: 600; margin-left: 10px;">⚠ Overdue</span>'
                  : ""
              }
              ${
                isToday
                  ? '<span style="color: #ffa502; font-weight: 600; margin-left: 10px;">📅 Due Today</span>'
                  : ""
              }
            </div>
            <div>Due: ${formatDate(task.dueDate)}</div>
          </div>
        </div>`;
    })
    .join("");
}

// Filter tasks by type
function filterTasksByType(filter) {
  switch (filter) {
    case "completed":
      return tasks.filter((task) => task.completed);
    case "pending":
      return tasks.filter((task) => !task.completed);
    case "high":
      return tasks.filter((task) => task.priority === "high");
    default:
      return tasks;
  }
}

// Filter tasks
function filterTasks(filter) {
  currentFilter = filter;

  document
    .querySelectorAll(".filter-btn")
    .forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");

  renderTasks();
}

// Toggle task completion
function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
    updateStats();
  }
}

// Edit task
function editTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    currentEditingId = id;
    document.getElementById("editTaskTitle").value = task.title;
    document.getElementById("editTaskDueDate").value = task.dueDate;
    document.getElementById("editTaskPriority").value = task.priority;
    document.getElementById("editModal").style.display = "block";
  }
}

// Save edited task
function saveEditedTask() {
  const task = tasks.find((t) => t.id === currentEditingId);
  if (task) {
    task.title = document.getElementById("editTaskTitle").value.trim();
    task.dueDate = document.getElementById("editTaskDueDate").value;
    task.priority = document.getElementById("editTaskPriority").value;

    if (!task.title) {
      alert("Please enter a task title");
      return;
    }

    closeModal();
    saveTasks();
    renderTasks();
    updateStats();
  }
}

// Close modal
function closeModal() {
  document.getElementById("editModal").style.display = "none";
  currentEditingId = null;
}

// Delete task
function deleteTask(id) {
  if (confirm("Are you sure you want to delete this task?")) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
  }
}

// Update statistics
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const today = new Date().toISOString().split("T")[0];
  const todayTasks = tasks.filter(
    (t) => t.dueDate === today && !t.completed
  ).length;
  const overdueTasks = tasks.filter(
    (t) => new Date(t.dueDate) < new Date() && !t.completed
  ).length;
  const highPriorityTasks = tasks.filter(
    (t) => t.priority === "high" && !t.completed
  ).length;

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("pendingTasks").textContent = pending;
  document.getElementById("completionRate").textContent = `${completionRate}%`;
  document.getElementById("todayTasks").textContent = todayTasks;
  document.getElementById("overdueTasks").textContent = overdueTasks;
  document.getElementById("highPriorityTasks").textContent = highPriorityTasks;

  document.getElementById("progressFill").style.width = `${completionRate}%`;
  document.getElementById(
    "progressText"
  ).textContent = `${completionRate}% Complete`;
}

// Format date
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Close modal when clicking outside
window.onclick = function (event) {
  const modal = document.getElementById("editModal");
  if (event.target === modal) {
    closeModal();
  }
};

// Add task with Enter key
document.getElementById("taskTitle").addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    addTask();
  }
});
