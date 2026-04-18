let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentIndex = -1;

// 🔔 Notification permission
if ("Notification" in window) {
    Notification.requestPermission();
}

function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function render() {
    let list = document.getElementById("taskList");
    list.innerHTML = "";

    tasks.forEach((t, i) => {
        let li = document.createElement("li");

        li.innerHTML = `
            <span onclick="toggleDone(${i})" class="${t.done ? 'done':''}">
                ${t.text}<br>${t.date} ${t.time}
            </span>
            <button class="delete" onclick="deleteTask(${i})">X</button>
        `;

        list.appendChild(li);
    });

    save();
}

function addTask() {
    let text = document.getElementById("taskInput").value;
    let date = document.getElementById("dateInput").value;
    let time = document.getElementById("timeInput").value;

    if (!text || !date || !time) {
        alert("Fill all fields!");
        return;
    }

    tasks.push({
        text,
        date,
        time,
        done: false,
        notified: false,
        snoozeTime: null
    });

    render();
}

// 🗑 delete
function deleteTask(i) {
    tasks.splice(i, 1);
    render();
}

// ✔ toggle done
function toggleDone(i) {
    tasks[i].done = !tasks[i].done;
    render();
}

// 🔥 NEXT TASK (FIXED)
function nextTask() {

    let upcoming = tasks
        .map((t, i) => ({...t, index: i}))
        .filter(t => !t.done)
        .sort((a, b) => new Date(a.date + " " + a.time) - new Date(b.date + " " + b.time));

    if (upcoming.length === 0) {
        alert("No upcoming tasks!");
        return;
    }

    // mark previous done
    if (currentIndex !== -1) {
        tasks[currentIndex].done = true;
    }

    let next = upcoming[0];
    currentIndex = next.index;

    // 🔥 autofill
    document.getElementById("taskInput").value = next.text;
    document.getElementById("dateInput").value = next.date;
    document.getElementById("timeInput").value = next.time;

    highlightTask(currentIndex);
    render();
}

// ⏮ PREVIOUS TASK (FIXED)
function prevTask() {

    let doneTasks = tasks
        .map((t, i) => ({...t, index: i}))
        .filter(t => t.done)
        .sort((a, b) => new Date(b.date + " " + b.time) - new Date(a.date + " " + a.time));

    if (doneTasks.length === 0) {
        alert("No previous tasks!");
        return;
    }

    let prev = doneTasks[0];
    currentIndex = prev.index;

    document.getElementById("taskInput").value = prev.text;
    document.getElementById("dateInput").value = prev.date;
    document.getElementById("timeInput").value = prev.time;

    highlightTask(currentIndex);
}

// 🎯 highlight
function highlightTask(index) {
    let items = document.querySelectorAll("li");

    items.forEach(i => i.classList.remove("highlight"));

    if (items[index]) {
        items[index].classList.add("highlight");
    }
}

// 🔔 Alarm system
setInterval(() => {
    let now = new Date();
    let currentDate = now.toISOString().split("T")[0];
    let currentTime = now.toTimeString().slice(0,5);

    tasks.forEach((t, i) => {

        let triggerTime = t.snoozeTime ? t.snoozeTime : t.time;

        if (t.date === currentDate && triggerTime === currentTime && !t.notified) {

            document.getElementById("alarmSound").play();

            if (Notification.permission === "granted") {
                new Notification("⏰ Reminder", {
                    body: t.text
                });
            }

            alert("⏰ " + t.text);

            let snooze = confirm("Snooze 5 min? 😴");

            if (snooze) {
                let newTime = new Date();
                newTime.setMinutes(newTime.getMinutes() + 5);

                tasks[i].snoozeTime = newTime.toTimeString().slice(0,5);
                tasks[i].notified = false;
            }

            t.notified = true;
        }
    });

    save();
}, 1000);

render();