const form = document.getElementById("bdayForm");
const nameInput = document.getElementById("name");
const groupInput = document.getElementById("group");
const dateInput = document.getElementById("date");
const list = document.getElementById("bdayList");
const emptyMsg = document.getElementById("empty");

const STORAGE_KEY = "makemyday.birthdays";

// Load saved birthdays from the browser (we'll swap this for a database later)
function load() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function save(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

let birthdays = load();

// Days from today until the next occurrence of this birthday
function daysUntil(dateStr) {
    const [, m, d] = dateStr.split("-").map(Number);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let next = new Date(today.getFullYear(), m - 1, d);
    if (next < today) next = new Date(today.getFullYear() + 1, m - 1, d);

    return Math.round((next - today) / 86400000);
}

function formatDate(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "long" });
}

function render() {
    list.innerHTML = "";
    emptyMsg.hidden = birthdays.length > 0;

    const sorted = [...birthdays].sort((a, b) => daysUntil(a.date) - daysUntil(b.date));

    for (const person of sorted) {
        const days = daysUntil(person.date);

        const li = document.createElement("li");
        if (days === 0) li.classList.add("today");

        const when = document.createElement("div");
        when.className = "when";
        when.textContent = days === 0 ? "Today!" : days;
        if (days !== 0) {
            const small = document.createElement("small");
            small.textContent = days === 1 ? "day left" : "days left";
            when.appendChild(small);
        }

        const info = document.createElement("div");
        info.className = "info";
        const strong = document.createElement("strong");
        strong.textContent = person.name;
        const meta = document.createElement("span");
        meta.textContent = formatDate(person.date) + (person.group ? " · " + person.group : "");
        info.append(strong, meta);

        const del = document.createElement("button");
        del.className = "del";
        del.type = "button";
        del.setAttribute("aria-label", "Delete " + person.name);
        del.textContent = "✕";
        del.addEventListener("click", () => {
            birthdays = birthdays.filter((p) => p.id !== person.id);
            save(birthdays);
            render();
        });

        li.append(when, info, del);
        list.appendChild(li);
    }
}

form.addEventListener("submit", (e) => {
    e.preventDefault();

    birthdays.push({
        id: Date.now(),
        name: nameInput.value.trim(),
        group: groupInput.value.trim(),
        date: dateInput.value, // format: YYYY-MM-DD
    });

    save(birthdays);
    render();
    form.reset();
    nameInput.focus();
});

render();
