// ==============================
// 1. ОСНОВНЫЕ ПЕРЕМЕННЫЕ
// ==============================

const $ = id => document.getElementById(id);

const defaultTasks = [
    {
        text: "Сделать дизайн сайта",
        importance: "high",
        difficulty: "medium",
        completed: false
    },
    {
        text: "Изучить основы PHP",
        importance: "medium",
        difficulty: "hard",
        completed: false
    },
    {
        text: "Создать базу данных",
        importance: "high",
        difficulty: "hard",
        completed: false
    },
    {
        text: "Посмотреть урок по JavaScript",
        importance: "low",
        difficulty: "easy",
        completed: true
    }
];

let tasks;

try {
    const savedTasks = localStorage.getItem("myTasks");
    tasks = savedTasks ? JSON.parse(savedTasks) : defaultTasks;
    if (!Array.isArray(tasks)) tasks = defaultTasks;
} catch (error) {
    tasks = defaultTasks;
}

let currentFilter = "all";
let editingTaskIndex = null;


// ==============================
// 2. СОХРАНЕНИЕ ЗАДАЧ
// ==============================

function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}


// ==============================
// 3. НАЗВАНИЯ КАТЕГОРИЙ
// ==============================

const importanceNames = {
    high: "Высокая",
    medium: "Средняя",
    low: "Низкая"
};

const difficultyNames = {
    easy: "Лёгкая",
    medium: "Средняя",
    hard: "Сложная"
};


// ==============================
// 4. ОТОБРАЖЕНИЕ ЗАДАЧ
// ==============================

function renderTasks() {
    const taskList = $("taskList");

    taskList.innerHTML = "";

    const visibleTasks = tasks
        .map((task, index) => ({
            ...task,
            originalIndex: index
        }))
        .filter(task => {
            if (currentFilter === "active") {
                return !task.completed;
            }

            if (currentFilter === "completed") {
                return task.completed;
            }

            return true;
        });

    if (visibleTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-message">
                Здесь пока нет задач.
            </div>
        `;
    }

    visibleTasks.forEach(task => {
        const card = document.createElement("article");

        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        const importanceClass = {
            high: "tag-high",
            medium: "tag-medium",
            low: "tag-low"
        }[task.importance] || "tag-medium";

        const difficultyClass = {
            easy: "tag-low",
            medium: "tag-medium",
            hard: "tag-high"
        }[task.difficulty] || "tag-medium";

        card.innerHTML = `
            <div class="task-top">
                <h3 class="task-name"></h3>
                <span class="task-number">
                    #${String(task.originalIndex + 1).padStart(2, "0")}
                </span>
            </div>

            <div class="task-tags">
                <span class="task-tag ${importanceClass}">
                    Важность: ${importanceNames[task.importance] || "Средняя"}
                </span>

                <span class="task-tag ${difficultyClass}">
                    Сложность: ${difficultyNames[task.difficulty] || "Средняя"}
                </span>
            </div>

            <div class="task-actions">
                <button class="task-action complete-button" type="button">
                    ${task.completed ? "Вернуть" : "Выполнено"}
                </button>

                <button class="task-action edit-button" type="button">
                    Изменить
                </button>

                <button class="task-action delete" type="button">
                    Удалить
                </button>
            </div>
        `;

        card.querySelector(".task-name").textContent = task.text;

        card.querySelector(".complete-button").addEventListener("click", () => {
            toggleTask(task.originalIndex);
        });

        card.querySelector(".edit-button").addEventListener("click", () => {
            editTask(task.originalIndex);
        });

        card.querySelector(".delete").addEventListener("click", () => {
            deleteTask(task.originalIndex);
        });

        taskList.appendChild(card);
    });

    updateStats();
}


// ==============================
// 5. ДОБАВЛЕНИЕ И РЕДАКТИРОВАНИЕ
// ==============================

$("taskForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const text = $("taskInput").value.trim();
    const importance = $("importance").value;
    const difficulty = $("difficulty").value;

    if (!text) return;

    if (editingTaskIndex !== null) {
        tasks[editingTaskIndex] = {
            ...tasks[editingTaskIndex],
            text,
            importance,
            difficulty
        };
    } else {
        tasks.push({
            text,
            importance,
            difficulty,
            completed: false
        });
    }

    saveTasks();
    cancelEdit();
    renderTasks();
});


// ==============================
// 6. РЕДАКТИРОВАНИЕ ЗАДАЧИ
// ==============================

function editTask(index) {
    const task = tasks[index];

    if (!task) return;

    editingTaskIndex = index;

    $("taskInput").value = task.text;
    $("importance").value = task.importance;
    $("difficulty").value = task.difficulty;

    $("addTaskBtn").textContent = "Сохранить изменения";
    $("cancelEditBtn").hidden = false;

    $("taskInput").focus();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ==============================
// 7. ОТМЕНА РЕДАКТИРОВАНИЯ
// ==============================

function cancelEdit() {
    editingTaskIndex = null;

    $("taskInput").value = "";
    $("importance").value = "medium";
    $("difficulty").value = "medium";

    $("addTaskBtn").textContent = "＋ Добавить задачу";
    $("cancelEditBtn").hidden = true;
}

$("cancelEditBtn").addEventListener("click", cancelEdit);


// ==============================
// 8. ВЫПОЛНЕНИЕ ЗАДАЧИ
// ==============================

function toggleTask(index) {
    if (!tasks[index]) return;

    tasks[index].completed = !tasks[index].completed;

    saveTasks();
    renderTasks();
}


// ==============================
// 9. УДАЛЕНИЕ ЗАДАЧИ
// ==============================

function deleteTask(index) {
    if (!confirm("Удалить эту задачу?")) return;

    if (editingTaskIndex === index) {
        cancelEdit();
    } else if (editingTaskIndex !== null && editingTaskIndex > index) {
        editingTaskIndex--;
    }

    tasks.splice(index, 1);

    saveTasks();
    renderTasks();
}


// ==============================
// 10. ФИЛЬТРЫ
// ==============================

document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-button").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();
    });
});


// ==============================
// 11. СТАТИСТИКА
// ==============================

function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const remaining = total - completed;

    const percent = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    // Верхние карточки

    $("total").textContent = total;
    $("done").textContent = completed;
    $("remaining").textContent = remaining;


    // Карточки статистики

    $("statsTotal").textContent = total;
    $("statsDone").textContent = completed;
    $("statsRemaining").textContent = remaining;


    // Общий прогресс

    $("progressFraction").textContent = `${completed} / ${total}`;
    $("statsPercent").textContent = `${percent}%`;

    $("progressCircle").style.background = `
        conic-gradient(
            var(--green) 0% ${percent}%,
            var(--ring-bg) ${percent}% 100%
        )
    `;

    $("progressDoneText").textContent = `${completed} задач`;
    $("progressRemainingText").textContent = `${remaining} задач`;


    // Важность задач

    const high = tasks.filter(task => task.importance === "high").length;
    const medium = tasks.filter(task => task.importance === "medium").length;
    const low = tasks.filter(task => task.importance === "low").length;

    $("importanceCount").textContent = total;
    $("importanceTotal").textContent = `${total} задач`;

    $("importanceHigh").textContent = high;
    $("importanceMedium").textContent = medium;
    $("importanceLow").textContent = low;

    const highPercent = total ? (high / total) * 100 : 0;
    const mediumPercent = total ? (medium / total) * 100 : 0;

    $("importanceChart").style.background = `
        conic-gradient(
            var(--red) 0% ${highPercent}%,
            var(--yellow) ${highPercent}% ${highPercent + mediumPercent}%,
            var(--green) ${highPercent + mediumPercent}% 100%
        )
    `;


    // Сложность задач

    const easy = tasks.filter(task => task.difficulty === "easy").length;
    const mediumDifficulty = tasks.filter(task => task.difficulty === "medium").length;
    const hard = tasks.filter(task => task.difficulty === "hard").length;

    $("difficultyEasy").textContent = easy;
    $("difficultyMedium").textContent = mediumDifficulty;
    $("difficultyHard").textContent = hard;

    $("difficultyTotal").textContent = `${total} задач`;

    $("easyBar").style.width = total ? `${easy / total * 100}%` : "0%";
    $("mediumBar").style.width = total ? `${mediumDifficulty / total * 100}%` : "0%";
    $("hardBar").style.width = total ? `${hard / total * 100}%` : "0%";


    // Совет дня

    if (total === 0) {
        $("focusText").textContent =
            "Добавь первую задачу, чтобы начать отслеживать свой прогресс.";
    } else if (remaining === 0) {
        $("focusText").textContent =
            "Отличная работа! Все задачи выполнены. Можно немного отдохнуть.";
    } else if (high > 0) {
        $("focusText").textContent =
            `У тебя ${high} задач с высокой важностью. Начни с них, чтобы не откладывать главное.`;
    } else {
        $("focusText").textContent =
            "Начни с самой простой задачи — так будет легче войти в рабочий ритм.";
    }
}


// ==============================
// 12. ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ
// ==============================

function showView(view) {
    const isTasks = view === "tasks";

    $("tasksView").hidden = !isTasks;
    $("statsView").hidden = isTasks;

    $("tasksButton").classList.toggle("active", isTasks);
    $("statsButton").classList.toggle("active", !isTasks);

    $("pageTitle").textContent = isTasks
        ? "Мои задачи"
        : "Статистика";

    $("pageSubtitle").textContent = isTasks
        ? "Планируй свой день и достигай целей"
        : "Твои результаты и прогресс";
}

$("tasksButton").addEventListener("click", () => showView("tasks"));
$("statsButton").addEventListener("click", () => showView("stats"));


// ==============================
// 13. ПЕРЕКЛЮЧЕНИЕ ТЕМЫ
// ==============================

function applyTheme(theme) {
    document.body.dataset.theme = theme;

    const isDark = theme === "dark";

    $("themeIcon").textContent = isDark ? "☀" : "☾";

    $("themeText").textContent = isDark
        ? "Светлая тема"
        : "Тёмная тема";

    localStorage.setItem("myTasksTheme", theme);
}


// По умолчанию — исходная тёмная тема

const savedTheme = localStorage.getItem("myTasksTheme") || "dark";

applyTheme(savedTheme);


// Обработчик кнопки

$("themeToggle").addEventListener("click", () => {
    const currentTheme = document.body.dataset.theme;

    const newTheme = currentTheme === "dark"
        ? "light"
        : "dark";

    applyTheme(newTheme);
});


// ==============================
// 14. ТЕКУЩАЯ ДАТА
// ==============================

function updateDate() {
    const now = new Date();

    $("todayDate").textContent = now.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}

updateDate();


// ==============================
// 15. GIGACHAT — AI-ПОМОЩНИК
// ==============================

const aiButton = $("aiRecommendBtn");
const aiResult = $("aiResult");
const aiResultText = $("aiResultText");

aiButton.addEventListener("click", getAIRecommendations);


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
    aiButton.textContent = "✦ Анализирую задачи...";

    aiResult.hidden = false;

    aiResultText.textContent =
        "GigaChat анализирует твои задачи. Подожди немного...";

    try {
        const response = await fetch("/api/recommend.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                tasks: activeTasks
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.error || "Ошибка получения рекомендаций"
            );
        }

        aiResultText.textContent = data.recommendation;

    } catch (error) {
        console.error("Ошибка AI:", error);

        aiResultText.textContent =
            "Не удалось получить рекомендации 😔\n\n" + error.message;

    } finally {
        aiButton.disabled = false;
        aiButton.innerHTML =
            '✦ Получить рекомендации <span>→</span>';
    }
}


// ==============================
// 16. ЗАПУСК ПРИЛОЖЕНИЯ
// ==============================

renderTasks();
showView("tasks");