
const defaultTasks = [
  {text:"Сделать дизайн сайта",importance:"Высокая",difficulty:"Средняя",completed:false},
  {text:"Изучить основы PHP",importance:"Средняя",difficulty:"Сложная",completed:false},
  {text:"Создать базу данных",importance:"Высокая",difficulty:"Сложная",completed:false},
  {text:"Посмотреть урок по JavaScript",importance:"Низкая",difficulty:"Лёгкая",completed:true}
];

// ===== ЗАГРУЗКА ЗАДАЧ =====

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
let editingTaskIndex = null;

const $ = id => document.getElementById(id);

// ===== ДАТА =====

$("todayDate").textContent = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric"
}).format(new Date());

// ===== ДОБАВЛЕНИЕ И СОХРАНЕНИЕ ЗАДАЧ =====

$("taskForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const text = $("taskInput").value.trim();

  if (!text) {
    $("taskInput").focus();
    $("taskInput").setCustomValidity("Введите название задачи");
    $("taskInput").reportValidity();
    $("taskInput").setCustomValidity("");
    return;
  }

  if (editingTaskIndex !== null) {

    // Обновляем существующую задачу
    tasks[editingTaskIndex] = {
      ...tasks[editingTaskIndex],
      text: text,
      importance: $("importance").value,
      difficulty: $("difficulty").value
    };

    // Сохраняем изменения
    saveTasks();

    // Сбрасываем режим редактирования
    cancelEdit();

    // Обновляем список сразу
    renderTasks();

    return;
  }

  // Добавляем новую задачу
  tasks.push({
    text: text,
    importance: $("importance").value,
    difficulty: $("difficulty").value,
    completed: false
  });

  $("taskInput").value = "";

  saveTasks();
  renderTasks();
});

// Добавление задачи по Enter
$("taskInput").addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    $("taskForm").requestSubmit();
  }
});

function addTask() {
  $("taskForm").requestSubmit();
}

// ===== РЕДАКТИРОВАНИЕ ЗАДАЧ =====

function editTask(index) {
  const task = tasks[index];

  if (!task) return;

  editingTaskIndex = index;

  $("taskInput").value = task.text;
  $("importance").value = task.importance;
  $("difficulty").value = task.difficulty;

  $("addTaskBtn").textContent = "Сохранить изменения";

  const cancelButton = $("cancelEditBtn");

  if (cancelButton) {
    cancelButton.hidden = false;
  }

  showView("tasks");

  $("taskInput").focus();
}

// ===== ОТМЕНА РЕДАКТИРОВАНИЯ =====

function cancelEdit() {
  editingTaskIndex = null;

  $("taskInput").value = "";

  $("addTaskBtn").textContent = "Добавить задачу";

  const cancelButton = $("cancelEditBtn");

  if (cancelButton) {
    cancelButton.hidden = true;
  }
}

// ===== УДАЛЕНИЕ ЗАДАЧ =====

function deleteTask(index) {
  tasks.splice(index, 1);

  if (editingTaskIndex === index) {
    cancelEdit();
  } else if (editingTaskIndex !== null && editingTaskIndex > index) {
    editingTaskIndex--;
  }

  saveTasks();
  renderTasks();
}

// ===== ВЫПОЛНЕНИЕ ЗАДАЧ =====

function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;

  saveTasks();
  renderTasks();
}

// ===== ОТОБРАЖЕНИЕ ЗАДАЧ =====

function renderTasks() {
  const list = $("taskList");

  // Очищаем старый список
  list.innerHTML = "";

  // Получаем задачи с учётом фильтра
  const visibleTasks = tasks
    .map((task, index) => ({...task, index}))
    .filter(task =>
      currentFilter === "all" ||
      (currentFilter === "active" && !task.completed) ||
      (currentFilter === "completed" && task.completed)
    );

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
      "Высокая": "high",
      "Средняя": "medium",
      "Низкая": "low"
    }[task.importance];

    const difficultyClass = {
      "Лёгкая": "difficulty-easy",
      "Средняя": "difficulty-medium",
      "Сложная": "difficulty-hard"
    }[task.difficulty];

    card.innerHTML = `
      <span class="task-number">#${String(task.index + 1).padStart(2, "0")}</span>
      <h3></h3>

      <div class="task-info">
        <span class="tag ${importanceClass}">
          Важность: ${task.importance}
        </span>

        <span class="tag ${difficultyClass}">
          Сложность: ${task.difficulty}
        </span>
      </div>

      <div class="task-actions">
        <button type="button" class="edit">Изменить</button>
        <button type="button" class="complete">
          ${task.completed ? "Вернуть" : "Выполнено"}
        </button>
        <button type="button" class="delete">Удалить</button>
      </div>
    `;

    card.querySelector("h3").textContent = task.text;

    card.querySelector(".edit").addEventListener("click", () => {
      editTask(task.index);
    });

    card.querySelector(".complete").addEventListener("click", () => {
      toggleTask(task.index);
    });

    card.querySelector(".delete").addEventListener("click", () => {
      deleteTask(task.index);
    });

    list.appendChild(card);
  });

  // Сохраняем задачи и обновляем статистику
  saveTasks();
  updateStats();
}

// ===== СТАТИСТИКА =====

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(task => task.completed).length;
  const remaining = total - done;
  const percent = total ? Math.round(done / total * 100) : 0;

  $("total").textContent = total;
  $("done").textContent = done;
  $("remaining").textContent = remaining;

  $("statsDone").textContent =
    done + (done === 1 ? " задача" : " задач");

  $("statsRemaining").textContent =
    remaining + (remaining === 1 ? " задача" : " задач");

  $("statsPercent").textContent = percent + "%";
  $("progressFraction").textContent = `${done} / ${total}`;

  $("progressCircle").style.background =
    `conic-gradient(var(--mint) ${percent * 3.6}deg, #30363b ${percent * 3.6}deg)`;

  const high = tasks.filter(task => task.importance === "Высокая").length;
  const medium = tasks.filter(task => task.importance === "Средняя").length;
  const low = tasks.filter(task => task.importance === "Низкая").length;

  $("importanceHigh").textContent = high;
  $("importanceMedium").textContent = medium;
  $("importanceLow").textContent = low;
  $("importanceTotal").textContent = total;

  $("importanceCaption").textContent =
    total + (total === 1 ? " задача" : " задач");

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

// ===== ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ =====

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

// ===== ФИЛЬТРЫ =====

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter-button").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    renderTasks();
  });
});

// ===== ЗАПУСК ПРИЛОЖЕНИЯ =====

renderTasks();

// ===== AI ASSISTANT =====

const aiButton = document.getElementById("aiRecommendBtn");
const aiResult = document.getElementById("aiResult");
const aiResultText = document.getElementById("aiResultText");

if (aiButton && aiResult && aiResultText) {
  aiButton.addEventListener("click", getAIRecommendations);
} else {
  console.error("Не найдены элементы AI-помощника в HTML");
}

async function getAIRecommendations() {
  const activeTasks = tasks
    .filter(task => !task.completed)
    .slice(0, 30)
    .map(task => ({
      text: task.text,
      importance: task.importance,
      difficulty: task.difficulty
    }));

  if (activeTasks.length === 0) {
    aiResult.hidden = false;
    aiResultText.textContent =
      "У тебя пока нет активных задач. Добавь новую задачу!";
    return;
  }

  aiButton.disabled = true;
  aiButton.innerHTML = "✦ Анализирую задачи...";

  aiResult.hidden = false;
  aiResultText.textContent =
    "GigaChat анализирует твои задачи. Подожди немного...";

  try {
    const response = await fetch("/api/recommend.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({tasks: activeTasks})
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Ошибка получения рекомендаций");
    }

    aiResultText.textContent = data.recommendation;

  } catch (error) {
    console.error("Ошибка AI:", error);

    aiResultText.textContent =
      "Не удалось получить рекомендации 😔\n\n" + error.message;

  } finally {
    aiButton.disabled = false;
    aiButton.innerHTML =
      '<span>✦</span> Получить рекомендации <span class="ai-button-arrow">→</span>';
  }
}

console.log("MyTasks JS загружен!");
console.log("AI-кнопка:", aiButton);
