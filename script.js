const STORAGE_KEY = "habitly-habits";

const defaultHabits = [
  { id: 1, name: "Drink water", emoji: "💧", completedDates: [] },
  { id: 2, name: "Read 20 pages", emoji: "📚", completedDates: [] },
  { id: 3, name: "Morning run", emoji: "🏃", completedDates: [] },
  { id: 4, name: "Meditate", emoji: "🧘", completedDates: [] },
  { id: 5, name: "Code for 1 hour", emoji: "💻", completedDates: [] },
];

const fallbackQuotes = [
  { quote: "We are what we repeatedly do.", author: "Will Durant" },
  { quote: "Small steps every day lead to big results.", author: "Unknown" },
  { quote: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
];

const habitGrid = document.getElementById("habit-grid");
const addForm = document.getElementById("add-form");
const habitInput = document.getElementById("habit-input");
const emojiRow = document.getElementById("emoji-row");
const formMessage = document.getElementById("form-message");
const doneToday = document.getElementById("done-today");
const todayDate = document.getElementById("today-date");
const quoteText = document.getElementById("quote-text");
const quoteAuthor = document.getElementById("quote-author");

let selectedEmoji = "⭐";

function loadHabits() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error("Could not read saved habits:", error);
  }
  return defaultHabits;
}

function saveHabits() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  } catch (error) {
    console.error("Could not save habits:", error);
  }
}

let habits = loadHabits();

function getToday() {
  return new Date().toLocaleDateString("en-CA");
}

function isDoneToday(habit) {
  return habit.completedDates.includes(getToday());
}

function showTodayDate() {
  const now = new Date();
  todayDate.textContent = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  todayDate.setAttribute("datetime", getToday());
}

function createHabitCard(habit) {
  const done = isDoneToday(habit);
  return `
    <article class="habit-card">
      <p class="habit-emoji">${habit.emoji}</p>
      <h3 class="habit-name">${habit.name}</h3>
          <p class="habit-streak">${habit.completedDates.length} ${habit.completedDates.length === 1 ? "day" : "days"}</p>
      <button class="btn btn-complete ${done ? "btn-done" : ""}" data-id="${habit.id}">
        ${done ? "Done ✓" : "Complete"}
      </button>
      <button class="btn btn-delete" data-id="${habit.id}">Delete</button>
    </article>
  `;
}

function updateSummary() {
  const doneCount = habits.filter(isDoneToday).length;
  doneToday.textContent = doneCount + "/" + habits.length;
}

function renderHabits() {
  if (habits.length === 0) {
    habitGrid.innerHTML =
      '<p class="empty-state">No habits yet. Add your first one above!</p>';
  } else {
    habitGrid.innerHTML = habits.map(createHabitCard).join("");
  }
  updateSummary();
}

function addHabit(name) {
  habits.push({
    id: Date.now(),
    name: name,
    emoji: selectedEmoji,
    completedDates: [],
  });
  saveHabits();
  renderHabits();
}

function toggleComplete(id) {
  const habit = habits.find(function (item) {
    return item.id === id;
  });
  const today = getToday();

  if (habit.completedDates.includes(today)) {
    habit.completedDates = habit.completedDates.filter(function (date) {
      return date !== today;
    });
  } else {
    habit.completedDates.push(today);
  }
  saveHabits();
  renderHabits();
}

function deleteHabit(id) {
  if (!confirm("Delete this habit?")) return;

  habits = habits.filter(function (habit) {
    return habit.id !== id;
  });
  saveHabits();
  renderHabits();
}

function showQuote(quote, author) {
  quoteText.textContent = '"' + quote + '"';
  quoteAuthor.textContent = "- " + author;
}

async function loadQuote() {
  quoteText.textContent = "Loading...";
  quoteAuthor.textContent = "";

  try {
    const response = await fetch("https://dummyjson.com/quotes/random");
    if (!response.ok) {
      throw new Error("Request failed");
    }
    const data = await response.json();
    showQuote(data.quote, data.author);
  } catch (error) {
    const random =
      fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
    showQuote(random.quote, random.author);
  }
}

emojiRow.addEventListener("click", function (event) {
  const option = event.target.closest(".emoji-option");
  if (!option) return;

  selectedEmoji = option.dataset.emoji;
  document.querySelectorAll(".emoji-option").forEach(function (button) {
    button.classList.remove("selected");
  });
  option.classList.add("selected");
});

addForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const name = habitInput.value.trim();

  if (name === "") {
    formMessage.textContent = "Please type a habit name.";
    return;
  }

  const isDuplicate = habits.some(function (habit) {
    return habit.name.toLowerCase() === name.toLowerCase();
  });
  if (isDuplicate) {
    formMessage.textContent = "You already have that habit.";
    return;
  }

  addHabit(name);
  formMessage.textContent = "";
  habitInput.value = "";
  habitInput.focus();
});

habitGrid.addEventListener("click", function (event) {
  const completeButton = event.target.closest(".btn-complete");
  const deleteButton = event.target.closest(".btn-delete");

  if (completeButton) {
    toggleComplete(Number(completeButton.dataset.id));
  } else if (deleteButton) {
    deleteHabit(Number(deleteButton.dataset.id));
  }
});

showTodayDate();
renderHabits();
loadQuote();