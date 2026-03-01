const habitInput = document.getElementById("habitInput");
const addBtn = document.getElementById("addBtn");
const habitList = document.getElementById("habitList");
const progressEl = document.getElementById("progress");
const progressFill = document.getElementById("progressFill");
const themeBtn = document.getElementById("themeBtn");
const langBtn = document.getElementById("langBtn");
const mainTitle = document.getElementById("mainTitle");

// 1. DİL VE TEMA VERİLERİ
let currentLang = localStorage.getItem("lang") || "TR";
let theme = localStorage.getItem("theme") || "dark";

const translations = {
  TR: {
    title: "Alışkanlık Takipçisi",
    placeholder: "Yeni alışkanlık ekle...",
    add: "Ekle",
    progress: "Bugün %{p} tamamladın",
    streak: "gün",
    lang: "EN"
  },
  EN: {
    title: "Habit Tracker",
    placeholder: "Add new habit...",
    add: "Add",
    progress: "Today %{p} completed",
    streak: "days",
    lang: "TR"
  }
};

// Sayfa ilk açıldığında ayarları yükle
document.body.className = theme === "light" ? "light" : "";
themeBtn.textContent = theme === "light" ? "🌞" : "🌙";
updateLanguageUI();

// 2. TEMA DEĞİŞTİRME
themeBtn.addEventListener("click", () => {
  theme = theme === "light" ? "dark" : "light";
  document.body.className = theme === "light" ? "light" : "";
  themeBtn.textContent = theme === "light" ? "🌞" : "🌙";
  localStorage.setItem("theme", theme);
});

// 3. DİL DEĞİŞTİRME
langBtn.addEventListener("click", () => {
  currentLang = currentLang === "TR" ? "EN" : "TR";
  localStorage.setItem("lang", currentLang);
  updateLanguageUI();
  renderHabits();
});

function updateLanguageUI() {
  const t = translations[currentLang];
  mainTitle.textContent = t.title;
  habitInput.placeholder = t.placeholder;
  addBtn.textContent = t.add;
  langBtn.textContent = t.lang;
}

// 4. VERİ YÖNETİMİ
let habits = JSON.parse(localStorage.getItem("habits")) || [];

function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function yesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

// 5. FONKSİYONLAR
function toggleComplete(index) {
  const today = todayStr();
  const yesterday = yesterdayStr();
  const habit = habits[index];

  if (habit.lastCompleted === today) {
    habit.lastCompleted = null;
    habit.streak = Math.max(0, habit.streak - 1);
  } else {
    if (habit.lastCompleted === yesterday) {
      habit.streak += 1;
    } else {
      habit.streak = 1;
    }
    habit.lastCompleted = today;
  }

  saveHabits();
  renderHabits();
}

function deleteHabit(index) {
  habits.splice(index, 1);
  saveHabits();
  renderHabits();
}

function updateProgress() {
  if (habits.length === 0) {
    progressEl.textContent = "";
    progressFill.style.width = "0%";
    return;
  }

  const done = habits.filter(h => h.lastCompleted === todayStr()).length;
  const percent = Math.round((done / habits.length) * 100);
  const t = translations[currentLang];
  progressEl.textContent = t.progress.replace("%{p}", percent);
  progressFill.style.width = percent + "%";
}

function renderHabits() {
  habitList.innerHTML = "";
  const t = translations[currentLang];

  habits.forEach((habit, index) => {
    const li = document.createElement("li");
    
    const row = document.createElement("div");
    row.className = "row";

    const span = document.createElement("span");
    span.textContent = habit.name;

    const actions = document.createElement("div");
    actions.className = "actions";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = habit.lastCompleted === todayStr();
    checkbox.addEventListener("change", () => toggleComplete(index));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener("click", () => deleteHabit(index));

    actions.appendChild(checkbox);
    actions.appendChild(deleteBtn);
    
    row.appendChild(span);
    row.appendChild(actions);

    const streakText = document.createElement("small");
    streakText.textContent = `🔥 ${habit.streak} ${t.streak}`;

    li.appendChild(row);
    li.appendChild(streakText);
    habitList.appendChild(li);
  });

  updateProgress();
}

addBtn.addEventListener("click", () => {
  const value = habitInput.value.trim();
  if (!value) return;

  habits.push({
    id: Date.now(),
    name: value,
    streak: 0,
    lastCompleted: null
  });

  habitInput.value = "";
  saveHabits();
  renderHabits();
});

// İlk çalıştırma
renderHabits();