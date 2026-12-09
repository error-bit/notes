
const defaultTasks = [
  {text:"Сделать дизайн сайта",importance:"Высокая",difficulty:"Средняя",completed:false},
  {text:"Изучить основы PHP",importance:"Средняя",difficulty:"Сложная",completed:false},
  {text:"Создать базу данных",importance:"Высокая",difficulty:"Сложная",completed:false},
  {text:"Посмотреть урок по JavaScript",importance:"Низкая",difficulty:"Лёгкая",completed:true}
];

// Загружаем задачи из памяти браузера
let tasks;

try {
  const savedTasks = localStorage.getItem("myTasks");
  tasks = savedTasks === null ? defaultTasks : JSON.parse(savedTasks);

  if (!Array.isArray(tasks)) {
    tasks = defaultTasks;
  }
} catch (error) {
  tasks = defaultTasks;
}

function saveTasks() {
  localStorage.setItem("myTasks", JSON.stringify(tasks));
}

let currentFilter = "all";
const $ = id => document.getElementById(id);

$("todayDate").textContent = new Intl.DateTimeFormat("ru-RU", {
  day:"2-digit", month:"2-digit", year:"numeric"
}).format(new Date());

$("taskForm").addEventListener("submit", event => {
  event.preventDefault();
  const text = $("taskInput").value.trim();
  if (!text) {
    $("taskInput").focus();
    $("taskInput").setCustomValidity("Введите название задачи");
    $("taskInput").reportValidity();
    $("taskInput").setCustomValidity("");
    return;
  }
  tasks.push({
    text,
    importance:$("importance").value,
    difficulty:$("difficulty").value,
    completed:false
  });
  $("taskInput").value = "";
  renderTasks();
});

$("taskInput").addEventListener("keydown", event => {
  if (event.key === "Enter") $("taskForm").requestSubmit();
});

function addTask() {
  $("taskForm").requestSubmit();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  renderTasks();
}

function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;
  renderTasks();
}

function renderTasks() {
    saveTasks();
  const list = $("taskList");
  list.innerHTML = "";

  const visibleTasks = tasks
    .map((task,index) => ({...task,index}))
    .filter(task => currentFilter === "all" ||
      (currentFilter === "active" && !task.completed) ||
      (currentFilter === "completed" && task.completed));

  if (!visibleTasks.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = currentFilter === "all"
      ? "Пока задач нет. Добавь первую задачу!"
      : "В этой категории пока нет задач.";
    list.appendChild(empty);
  }

  visibleTasks.forEach(task => {
    const card = document.createElement("article");
    card.className = "task-card" + (task.completed ? " completed" : "");

    const importanceClass = {
      "Высокая":"high",
      "Средняя":"medium",
      "Низкая":"low"
    }[task.importance];

    const difficultyClass = {
      "Лёгкая":"difficulty-easy",
      "Средняя":"difficulty-medium",
      "Сложная":"difficulty-hard"
    }[task.difficulty];

    card.innerHTML = `
      <span class="task-number">#${String(task.index+1).padStart(2,"0")}</span>
      <h3></h3>
      <div class="task-info">
        <span class="tag ${importanceClass}">Важность: ${task.importance}</span>
        <span class="tag ${difficultyClass}">Сложность: ${task.difficulty}</span>
      </div>
      <div class="task-actions">
        <button class="complete">${task.completed ? "Вернуть" : "Выполнено"}</button>
        <button class="delete">Удалить</button>
      </div>`;

    card.querySelector("h3").textContent = task.text;
    card.querySelector(".complete").addEventListener("click", () => toggleTask(task.index));
    card.querySelector(".delete").addEventListener("click", () => deleteTask(task.index));

    list.appendChild(card);
  });

  updateStats();
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(task => task.completed).length;
  const remaining = total - done;
  const percent = total ? Math.round(done / total * 100) : 0;

  $("total").textContent = total;
  $("done").textContent = done;
  $("remaining").textContent = remaining;
  $("statsDone").textContent = done + (done === 1 ? " задача" : " задач");
  $("statsRemaining").textContent = remaining + (remaining === 1 ? " задача" : " задач");
  $("statsPercent").textContent = percent + "%";
  $("progressFraction").textContent = `${done} / ${total}`;

  $("progressCircle").style.background =
    `conic-gradient(var(--mint) ${percent*3.6}deg, #30363b ${percent*3.6}deg)`;

  const high = tasks.filter(task => task.importance === "Высокая").length;
  const medium = tasks.filter(task => task.importance === "Средняя").length;
  const low = tasks.filter(task => task.importance === "Низкая").length;

  $("importanceHigh").textContent = high;
  $("importanceMedium").textContent = medium;
  $("importanceLow").textContent = low;
  $("importanceTotal").textContent = total;
  $("importanceCaption").textContent = total + (total === 1 ? " задача" : " задач");

  const highEnd = total ? high / total * 100 : 0;
  const mediumEnd = total ? (high + medium) / total * 100 : 0;

  $("importanceChart").style.background = total
    ? `conic-gradient(var(--coral) 0% ${highEnd}%, var(--yellow) ${highEnd}% ${mediumEnd}%, var(--mint) ${mediumEnd}% 100%)`
    : "#30363b";

  const easy = tasks.filter(task => task.difficulty === "Лёгкая").length;
  const mediumDifficulty = tasks.filter(task => task.difficulty === "Средняя").length;
  const hard = tasks.filter(task => task.difficulty === "Сложная").length;

  $("difficultyEasy").textContent = easy;
  $("difficultyMedium").textContent = mediumDifficulty;
  $("difficultyHard").textContent = hard;

  $("easyBar").style.width = (total ? easy / total * 100 : 0) + "%";
  $("mediumBar").style.width = (total ? mediumDifficulty / total * 100 : 0) + "%";
  $("hardBar").style.width = (total ? hard / total * 100 : 0) + "%";

  const highPriority = tasks.filter(
    task => task.importance === "Высокая" && !task.completed
  ).length;

  $("focusText").textContent = highPriority
    ? `${highPriority} ${highPriority === 1 ? "задача с высокой важностью требует" : "задачи с высокой важностью требуют"} внимания.`
    : "Отлично! Нет незавершённых задач высокой важности.";
}

function showView(view) {
  const isStats = view === "stats";

  $("tasksView").hidden = isStats;
  $("statsView").hidden = !isStats;

  $("pageTitle").textContent = isStats ? "Статистика" : "Мои задачи";
  $("pageSubtitle").textContent = isStats
    ? "Твои результаты и прогресс"
    : "Планируй свой день и достигай целей";

  $("tasksButton").classList.toggle("active", !isStats);
  $("statsButton").classList.toggle("active", isStats);
}

$("tasksButton").addEventListener("click", () => showView("tasks"));
$("statsButton").addEventListener("click", () => showView("stats"));

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter-button").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    renderTasks();
  });
});

renderTasks();

