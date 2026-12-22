const $ = (id) => document.getElementById(id);

function loadData(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : fallback;
  } catch {
    return fallback;
  }
}

let profile = JSON.parse(localStorage.getItem("eduProfile") || "{}");
let marks = loadData("eduMarks", []);
let exams = loadData("eduExams", []);
let tasks = loadData("eduTasks", []);

// Date
$("today").textContent = new Date().toLocaleDateString("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric"
});

// Navigation
document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach(btn =>
      btn.classList.remove("active")
    );

    document.querySelectorAll(".page").forEach(page =>
      page.classList.remove("active-page")
    );

    button.classList.add("active");
    $(button.dataset.page).classList.add("active-page");
    $("pageTitle").textContent = button.textContent;

    updateDashboard();
  });
});

// Profile
$("profileForm").addEventListener("submit", event => {
  event.preventDefault();

  profile = {
    name: $("studentName").value.trim(),
    email: $("studentEmail").value.trim(),
    studentClass: $("studentClass").value.trim(),
    roll: $("rollNumber").value.trim()
  };

  localStorage.setItem("eduProfile", JSON.stringify(profile));
  $("profileMessage").textContent = "Profile saved successfully!";

  updateDashboard();
});

$("studentName").value = profile.name || "";
$("studentEmail").value = profile.email || "";
$("studentClass").value = profile.studentClass || "";
$("rollNumber").value = profile.roll || "";

// Marks
$("marksForm").addEventListener("submit", event => {
  event.preventDefault();

  const subject = $("subjectName").value.trim();
  const obtained = Number($("obtainedMarks").value);
  const total = Number($("totalMarks").value);

  if (!subject || total <= 0 || obtained < 0 || obtained > total) {
    alert("Please enter valid marks.");
    return;
  }

  marks.push({
    id: Date.now(),
    subject,
    obtained,
    total
  });

  localStorage.setItem("eduMarks", JSON.stringify(marks));

  $("marksForm").reset();
  $("totalMarks").value = 100;

  renderMarks();
  updateDashboard();
});

function renderMarks() {
  $("marksTable").innerHTML = "";

  marks.forEach(item => {
    const row = document.createElement("tr");

    const values = [
      item.subject,
      item.obtained,
      item.total,
      (item.obtained / item.total * 100).toFixed(1) + "%"
    ];

    values.forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    const action = document.createElement("td");
    const deleteBtn = document.createElement("button");

    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";

    deleteBtn.addEventListener("click", () => {
      marks = marks.filter(m => m.id !== item.id);
      localStorage.setItem("eduMarks", JSON.stringify(marks));

      renderMarks();
      updateDashboard();
    });

    action.appendChild(deleteBtn);
    row.appendChild(action);
    $("marksTable").appendChild(row);
  });
}

// Exams
$("examForm").addEventListener("submit", event => {
  event.preventDefault();

  exams.push({
    id: Date.now(),
    name: $("examName").value.trim(),
    subject: $("examSubject").value.trim(),
    date: $("examDate").value
  });

  localStorage.setItem("eduExams", JSON.stringify(exams));

  $("examForm").reset();

  renderExams();
  updateDashboard();
});

function renderExams() {
  $("examList").innerHTML = "";

  if (exams.length === 0) {
    $("examList").textContent = "No exams added yet.";
    return;
  }

  [...exams].sort((a, b) => a.date.localeCompare(b.date))
    .forEach(exam => {
      const item = document.createElement("div");
      item.className = "exam-item";

      const details = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = exam.name;

      const subject = document.createElement("p");
      subject.textContent = exam.subject;

      const date = document.createElement("p");
      date.textContent = new Date(
        exam.date + "T00:00:00"
      ).toLocaleDateString("en-IN");

      details.append(title, subject, date);

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "delete-btn";

      deleteBtn.addEventListener("click", () => {
        exams = exams.filter(e => e.id !== exam.id);
        localStorage.setItem("eduExams", JSON.stringify(exams));

        renderExams();
        updateDashboard();
      });

      item.append(details, deleteBtn);
      $("examList").appendChild(item);
    });
}

// Study Planner - Add Task
$("taskForm").addEventListener("submit", event => {
  event.preventDefault();

  const task = {
    id: Date.now(),
    name: $("taskName").value.trim(),
    subject: $("taskSubject").value.trim(),
    date: $("taskDate").value,
    time: $("taskTime").value,
    priority: $("taskPriority").value,
    completed: false
  };

  if (!task.name || !task.subject || !task.date || !task.time) {
    alert("Please fill all task details.");
    return;
  }

  tasks.push(task);

  localStorage.setItem("eduTasks", JSON.stringify(tasks));

  $("taskForm").reset();

  renderTasks();
  updateDashboard();
});

// Study Planner - Display Tasks
function renderTasks() {
  $("taskList").innerHTML = "";

  if (tasks.length === 0) {
    $("taskList").textContent =
      "No tasks added yet. Create your first study task!";
    updateTaskCounts();
    return;
  }

  const sortedTasks = [...tasks].sort((a, b) => {
    return (a.date + a.time).localeCompare(b.date + b.time);
  });

  sortedTasks.forEach(task => {
    const item = document.createElement("div");
    item.className = "task-item";

    const details = document.createElement("div");
    details.className = "task-details";

    if (task.completed) {
      details.classList.add("task-completed");
    }

    const title = document.createElement("h3");
    title.textContent = task.name;

    const subject = document.createElement("p");
    subject.textContent = "Subject: " + task.subject;

    const date = document.createElement("p");
    date.textContent =
      "Date: " +
      new Date(task.date + "T00:00:00").toLocaleDateString("en-IN");

    const time = document.createElement("p");
    time.textContent = "Time: " + task.time;

    const priority = document.createElement("span");
    priority.className = "priority " + task.priority;
    priority.textContent = task.priority + " Priority";

    details.append(title, subject, date, time, priority);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.title = "Mark as completed";

    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;

      localStorage.setItem("eduTasks", JSON.stringify(tasks));

      renderTasks();
      updateDashboard();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";

    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter(t => t.id !== task.id);

      localStorage.setItem("eduTasks", JSON.stringify(tasks));

      renderTasks();
      updateDashboard();
    });

    actions.append(checkbox, deleteBtn);
    item.append(details, actions);

    $("taskList").appendChild(item);
  });

  updateTaskCounts();
}

// Study Planner - Counts
function updateTaskCounts() {
  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;

  $("totalTasks").textContent = tasks.length;
  $("completedTasks").textContent = completed;
  $("pendingTasks").textContent = pending;

  $("dashboardTaskCount").textContent = tasks.length;
  $("dashboardCompletedCount").textContent = completed;
}

// Dashboard and Report
function updateDashboard() {
  $("subjectCount").textContent = marks.length;
  $("examCount").textContent = exams.length;

  const obtained = marks.reduce((sum, m) => sum + m.obtained, 0);
  const total = marks.reduce((sum, m) => sum + m.total, 0);
  const percentage = total ? obtained / total * 100 : 0;

  $("averageMarks").textContent = percentage.toFixed(1) + "%";

  $("studentOverview").textContent = profile.name
    ? `Welcome ${profile.name}! Roll Number: ${profile.roll || "Not added"} | Class: ${profile.studentClass || "Not added"}`
    : "Please enter your profile details.";

  $("reportObtained").textContent = obtained;
  $("reportTotal").textContent = total;
  $("reportPercentage").textContent = percentage.toFixed(1) + "%";

  $("reportStatus").textContent = marks.length
    ? (marks.every(m => m.obtained / m.total * 100 >= 35)
      ? "All entered subjects have 35% or more marks."
      : "Some entered subjects are below 35%.")
    : "Add subject marks to view your report.";

  updateTaskCounts();
}

// Initial Display
renderMarks();
renderExams();
renderTasks();
updateDashboard();