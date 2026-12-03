
let tasks = [
    {
        text: "Сделать дизайн сайта",
        importance: "Высокая",
        difficulty: "Средняя",
        completed: false
    },
    {
        text: "Изучить основы PHP",
        importance: "Средняя",
        difficulty: "Сложная",
        completed: false
    },
    {
        text: "Создать базу данных",
        importance: "Высокая",
        difficulty: "Сложная",
        completed: false
    },
    {
        text: "Посмотреть урок по JavaScript",
        importance: "Низкая",
        difficulty: "Лёгкая",
        completed: true
    }
];

// Добавление задачи

function addTask() {

    const input = document.getElementById("taskInput");

    const importance = document.getElementById("importance").value;

    const difficulty = document.getElementById("difficulty").value;

    const text = input.value.trim();

    if (text === "") {
        alert("Введите название задачи!");
        return;
    }

    tasks.push({
        text: text,
        importance: importance,
        difficulty: difficulty,
        completed: false
    });

    input.value = "";

    renderTasks();
}

// Удаление задачи

function deleteTask(index) {

    tasks.splice(index, 1);

    renderTasks();
}

// Выполнение задачи

function toggleTask(index) {

    tasks[index].completed = !tasks[index].completed;

    renderTasks();
}

// Отображение карточек

function renderTasks() {

    const list = document.getElementById("taskList");

    list.innerHTML = "";

    if (tasks.length === 0) {

        list.innerHTML = '<p class="empty">Пока задач нет</p>';

    }

    tasks.forEach((task, index) => {

        const card = document.createElement("div");

        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        const importanceClass = {
            "Высокая": "high",
            "Средняя": "medium",
            "Низкая": "low"
        }[task.importance];

        card.innerHTML = `
            <h3></h3>

            <div class="task-info">

                <span class="tag ${importanceClass}">
                    Важность: ${task.importance}
                </span>

                <span class="tag medium">
                    Сложность: ${task.difficulty}
                </span>

            </div>

            <div class="task-actions">

                <button class="complete">
                    ${task.completed ? "Вернуть" : "Выполнено"}
                </button>

                <button class="delete">
                    Удалить
                </button>

            </div>
        `;

        card.querySelector("h3").textContent = task.text;

        card.querySelector(".complete").addEventListener("click", () => {
            toggleTask(index);
        });

        card.querySelector(".delete").addEventListener("click", () => {
            deleteTask(index);
        });

        list.appendChild(card);

    });

    updateStats();
}

// Обновление статистики


function updateStats() {

    // Общее количество задач

    const total = tasks.length;

    // Выполненные задачи

    const done = tasks.filter(task => task.completed).length;

    // Невыполненные задачи

    const remaining = total - done;

    // Процент выполнения

    const percent = total === 0
        ? 0
        : Math.round((done / total) * 100);


    // Обновление основной статистики

    document.getElementById("total").textContent = total;
    document.getElementById("done").textContent = done;
    document.getElementById("remaining").textContent = remaining;


    // Обновление подробной статистики

    document.getElementById("statsTotal").textContent = total;
    document.getElementById("statsDone").textContent = done;
    document.getElementById("statsRemaining").textContent = remaining;
    document.getElementById("statsPercent").textContent = percent + "%";


    // Полоса прогресса

    document.getElementById("progressBar").style.width = percent + "%";


    // Подсчёт важности

    const highImportance = tasks.filter(
        task => task.importance === "Высокая"
    ).length;

    const mediumImportance = tasks.filter(
        task => task.importance === "Средняя"
    ).length;

    const lowImportance = tasks.filter(
        task => task.importance === "Низкая"
    ).length;


    // Вывод важности

    document.getElementById("importanceHigh").textContent = highImportance;
    document.getElementById("importanceMedium").textContent = mediumImportance;
    document.getElementById("importanceLow").textContent = lowImportance;


    // Подсчёт сложности

    const hardDifficulty = tasks.filter(
        task => task.difficulty === "Сложная"
    ).length;

    const mediumDifficulty = tasks.filter(
        task => task.difficulty === "Средняя"
    ).length;

    const easyDifficulty = tasks.filter(
        task => task.difficulty === "Лёгкая"
    ).length;


    // Вывод сложности

    document.getElementById("difficultyHard").textContent = hardDifficulty;
    document.getElementById("difficultyMedium").textContent = mediumDifficulty;
    document.getElementById("difficultyEasy").textContent = easyDifficulty;

}


// Первоначальное отображение

renderTasks();


// Открытие и закрытие статистики

const statsButton = document.getElementById("statsButton");
const statsPanel = document.getElementById("statsPanel");

statsButton.addEventListener("click", function() {

    statsPanel.hidden = !statsPanel.hidden;

    statsButton.classList.toggle("active", !statsPanel.hidden);

});
