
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
    const total = tasks.length;

    const done = tasks.filter(task => task.completed).length;
    const remaining = total - done;

    const percent = total === 0
        ? 0
        : Math.round((done / total) * 100);

    // Общие показатели
    document.getElementById("total").textContent = total;
    document.getElementById("done").textContent = done;
    document.getElementById("remaining").textContent = remaining;

    document.getElementById("statsTotal").textContent = total;
    document.getElementById("statsDone").textContent = done;
    document.getElementById("statsPercent").textContent = percent + "%";

    // Круговой прогресс
    const progressCircle = document.getElementById("progressCircle");

    progressCircle.style.background = `
        conic-gradient(
            #22c55e ${percent * 3.6}deg,
            #eeeeee ${percent * 3.6}deg
        )
    `;

    // Важность задач
    const high = tasks.filter(
        task => task.importance === "Высокая"
    ).length;

    const medium = tasks.filter(
        task => task.importance === "Средняя"
    ).length;

    const low = tasks.filter(
        task => task.importance === "Низкая"
    ).length;

    document.getElementById("importanceHigh").textContent = high;
    document.getElementById("importanceMedium").textContent = medium;
    document.getElementById("importanceLow").textContent = low;
    document.getElementById("importanceTotal").textContent = total;

    // Кольцевая диаграмма
    const highPercent = total ? high / total * 100 : 0;
    const mediumPercent = total ? medium / total * 100 : 0;
    const lowPercent = total ? low / total * 100 : 0;

    const importanceChart = document.getElementById("importanceChart");

    importanceChart.style.background = total === 0
        ? "#eeeeee"
        : `conic-gradient(
            #ef4444 0% ${highPercent}%,
            #f59e0b ${highPercent}% ${highPercent + mediumPercent}%,
            #22c55e ${highPercent + mediumPercent}% 100%
        )`;

    // Сложность задач
    const easy = tasks.filter(
        task => task.difficulty === "Лёгкая"
    ).length;

    const mediumDifficulty = tasks.filter(
        task => task.difficulty === "Средняя"
    ).length;

    const hard = tasks.filter(
        task => task.difficulty === "Сложная"
    ).length;

    document.getElementById("difficultyEasy").textContent = easy;
    document.getElementById("difficultyMedium").textContent = mediumDifficulty;
    document.getElementById("difficultyHard").textContent = hard;

    // Длина цветных полос
    document.getElementById("easyBar").style.width =
        (total ? easy / total * 100 : 0) + "%";

    document.getElementById("mediumBar").style.width =
        (total ? mediumDifficulty / total * 100 : 0) + "%";

    document.getElementById("hardBar").style.width =
        (total ? hard / total * 100 : 0) + "%";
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
