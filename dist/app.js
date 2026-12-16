const $ = (s, p = document) => p.querySelector(s),
  $$ = (s, p = document) => [...p.querySelectorAll(s)];
const state = JSON.parse(localStorage.getItem("forge-state") || "{}");
Object.assign(state, {
  activeDate: state.activeDate || null,
  protein: state.protein || 0,
  calories: state.calories || 0,
  water: state.water || 0,
  logs: state.logs || [],
  workoutLogs: state.workoutLogs || [],
  weightHistory: state.weightHistory || [],
  mood: state.mood || null,
  exerciseChecks: state.exerciseChecks || {},
  streak: state.streak || 0,
  weight: state.weight || "62.0",
  completed: state.completed || [],
  customExercises: state.customExercises || [],
  phase: state.phase || "foundation",
  foundationSessions: state.foundationSessions || 0,
  nextSessions: state.nextSessions || [],
  pendingCoachSession: state.pendingCoachSession || null,
});
const now = new Date(),
  activeDate = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
  dayName = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
  })
    .format(now)
    .toUpperCase(),
  day = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ].indexOf(dayName),
  proteinGoal = 100,
  calorieGoal = 2600;
const dayRules = {
  0: { eggs: true, chicken: false },
  1: { eggs: true, chicken: true },
  2: { eggs: false, chicken: false },
  3: { eggs: true, chicken: true },
  4: { eggs: true, chicken: false },
  5: { eggs: true, chicken: true },
  6: { eggs: false, chicken: false },
};
const library = [
  ...[
    "Flat bench press",
    "Incline bench press",
    "Decline bench press",
    "Cable fly",
    "Dumbbell fly",
    "Pec deck fly",
    "Push-up",
  ].map((name) => ({ name, focus: "chest" })),
  ...[
    "Lat pulldown",
    "Seated cable row",
    "Barbell row",
    "One-arm dumbbell row",
    "Hyperextension",
    "Machine row",
    "T-bar row",
    "Pull-up",
    "Assisted pull-up",
  ].map((name) => ({ name, focus: "back" })),
  ...[
    "Leg press",
    "Leg extension",
    "Back squat",
    "Hamstring curl",
    "Calf raise",
    "Romanian deadlift",
    "Bulgarian split squat",
    "Hip thrust",
  ].map((name) => ({ name, focus: "legs" })),
  ...["Barbell curl", "Hammer curl", "Preacher curl", "EZ-bar curl"].map(
    (name) => ({ name, focus: "biceps" }),
  ),
  ...[
    "Overhead dumbbell extension",
    "Rope pushdown",
    "Close-grip bench press",
  ].map((name) => ({ name, focus: "triceps" })),
  ...[
    "Lateral raise",
    "Front raise",
    "Shoulder press",
    "Arnold press",
    "Shrugs",
    "Face pull",
  ].map((name) => ({ name, focus: "shoulders" })),
  ...[
    "Cable crunch",
    "Hanging knee raise",
    "Dead bug",
    "Plank",
    "Ab-wheel rollout",
  ].map((name) => ({ name, focus: "abs" })),
  ...[
    "Treadmill easy run",
    "Treadmill intervals",
    "Incline walk",
    "Rowing machine",
  ].map((name) => ({ name, focus: "stamina" })),
];
const fullBodyA = [
  {
    name: "Leg press",
    focus: "legs",
    sets: "3 × 8–10",
    note: "2 reps in reserve",
  },
  {
    name: "Flat bench press",
    focus: "chest",
    sets: "3 × 6–8",
    note: "Clean reps, no grinder",
  },
  {
    name: "Lat pulldown",
    focus: "back",
    sets: "3 × 8–10",
    note: "Full stretch and control",
  },
  {
    name: "Hamstring curl",
    focus: "legs",
    sets: "2 × 10–12",
    note: "Controlled eccentric",
  },
  {
    name: "Shoulder press",
    focus: "shoulders",
    sets: "2 × 8–10",
    note: "Added in place of Pallof press",
  },
  {
    name: "Cable crunch",
    focus: "abs",
    sets: "2 × 12–15",
    note: "Slow and braced",
  },
];
const fullBodyB = [
  {
    name: "Back squat",
    focus: "legs",
    sets: "3 × 5",
    note: "Easy technical weight only",
  },
  {
    name: "Incline bench press",
    focus: "chest",
    sets: "3 × 6–8",
    note: "Leave 1–2 reps in reserve",
  },
  {
    name: "Seated cable row",
    focus: "back",
    sets: "3 × 8–10",
    note: "No jerking",
  },
  {
    name: "Leg extension",
    focus: "legs",
    sets: "2 × 12",
    note: "Controlled squeeze",
  },
  {
    name: "Face pull",
    focus: "shoulders",
    sets: "2 × 12–15",
    note: "Shoulder health",
  },
  {
    name: "Hanging knee raise",
    focus: "abs",
    sets: "2 × 8–12",
    note: "No swinging",
  },
];
const pushStrength = [
  {
    name: "Flat bench press",
    focus: "chest",
    sets: "4 × 4–6",
    note: "Primary strength lift",
  },
  {
    name: "Incline bench press",
    focus: "chest",
    sets: "3 × 6–8",
    note: "Controlled volume",
  },
  {
    name: "Shoulder press",
    focus: "shoulders",
    sets: "3 × 6–8",
    note: "Seated if needed",
  },
  {
    name: "Cable fly",
    focus: "chest",
    sets: "2 × 10–12",
    note: "Slow stretch",
  },
  {
    name: "Lateral raise",
    focus: "shoulders",
    sets: "3 × 12–15",
    note: "No swinging",
  },
  {
    name: "Rope pushdown",
    focus: "triceps",
    sets: "3 × 10–12",
    note: "Full lockout",
  },
  {
    name: "Cable crunch",
    focus: "abs",
    sets: "3 × 12–15",
    note: "Finish controlled",
  },
];
if (!state.activeDate) {
  state.activeDate = activeDate;
} else if (state.activeDate !== activeDate) {
  Object.assign(state, {
    activeDate,
    protein: 0,
    calories: 0,
    water: 0,
    logs: [],
    workoutLogs: [],
    completed: [],
    mood: null,
    exerciseChecks: {},
  });
}
if (state.editorVersion !== 4) {
  state.currentExercises = fullBodyA.map((x) => ({ ...x }));
  state.customExercises = [];
  state.editorVersion = 4;
} else
  state.currentExercises =
    state.currentExercises || fullBodyA.map((x) => ({ ...x }));
function reconcileHomeMeals() {
  state.logs
    .filter((log) =>
      ["breakfast", "lunch", "dinner"].includes(
        String(log.mealType || "").toLowerCase(),
      ),
    )
    .forEach((log) => {
      const key = `plan-${log.mealType.toLowerCase()}`;
      if (!state.completed.includes(key)) state.completed.push(key);
    });
}
reconcileHomeMeals();
function save() {
  localStorage.setItem("forge-state", JSON.stringify(state));
  window.dispatchEvent(new CustomEvent("forge:state-changed"));
}
function toast(m) {
  const t = $("#toast");
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}
function idFor(x) {
  return `plan-${x.id}`;
}
function mealPlan() {
  return [
    {
      id: "water",
      time: "08:00",
      title: "Wake + hydrate",
      detail:
        "Water first. Then your usual hot milk + coffee. Nothing is auto-completed.",
      protein: 8,
      calories: 150,
      kind: "drink",
    },
    {
      id: "breakfast",
      time: "10:30",
      title: "Your household breakfast",
      detail:
        "Eat what is made at home, then describe it in Food so FORGE can estimate it.",
      kind: "home",
    },
    {
      id: "bridge",
      time: "12:45",
      title: "Bridge the long gap",
      detail:
        "2 dates + a small mixed handful of soaked almonds, cashews and raisins.",
      protein: 6,
      calories: 260,
      kind: "snack",
    },
    {
      id: "lunch",
      time: "15:00",
      title: "Your household lunch",
      detail:
        "Log the actual roti, rice, dal, vegetables or paneer you had; do not force a preset plate.",
      kind: "home",
    },
    {
      id: "preworkout",
      time: "18:15",
      title: "Pre-workout fuel",
      detail:
        "2 slices bread + 2 dates + water. Light enough to train at 19:30.",
      protein: 7,
      calories: 280,
      kind: "snack",
    },
    {
      id: "workout",
      time: "19:30",
      title:
        state.phase === "foundation"
          ? "Foundation training"
          : "Strength training",
      detail:
        state.phase === "foundation"
          ? "Full-body re-entry session. Controlled reps; do not chase failure today."
          : "Your editable strength session. Log what you actually do.",
      kind: "workout",
    },
    {
      id: "dinner",
      time: "22:00",
      title: "Your household dinner",
      detail:
        "Log what was cooked. The coach will suggest only the useful add-on if your day is short.",
      kind: "home",
    },
    {
      id: "topup",
      time: "23:30",
      title: "Only if genuinely hungry",
      detail:
        "Your usual hot milk. Skip it if you feel too full; do not force-feed.",
      protein: 8,
      calories: 150,
      kind: "drink",
    },
  ];
}
function sessionExercises() {
  return state.currentExercises;
}
function focusOf(exercises = sessionExercises()) {
  return [...new Set(exercises.map((x) => x.focus))];
}
function upcoming() {
  const f = focusOf(),
    order = f.includes("chest")
      ? [
          "Pull strength + easy run",
          "Legs + abs",
          "Cricket / stamina",
          "Push strength",
        ]
      : f.includes("back")
        ? ["Legs + abs", "Push strength", "Cricket / stamina", "Pull strength"]
        : f.includes("legs")
          ? ["Push strength", "Pull strength + easy run", "Legs + abs"]
          : [
              "Push strength",
              "Pull strength",
              "Legs + abs",
              "Cricket / stamina",
            ];
  return order.map((name) => ({
    name,
    detail: name.includes("Legs")
      ? "Back squat · leg press · hamstring curl · calves · abs"
      : name.includes("Pull")
        ? "Pull-up/pulldown · row · face pull · biceps · 15–20 min easy run"
        : name.includes("Cricket")
          ? "Cricket match or 20–30 min easy run · mobility · core"
          : "Bench press · incline press · shoulder press · lateral raise · triceps · abs",
  }));
}
function renderTotals() {
  $("#protein-value").textContent = state.protein;
  $("#protein-sub").textContent = state.protein;
  $("#calorie-value").textContent = state.calories.toLocaleString();
  $("#calorie-sub").textContent = state.calories.toLocaleString();
  $("#water-value").textContent = state.water;
  $(".protein").style.setProperty(
    "--pct",
    `${Math.min(100, (state.protein / proteinGoal) * 100)}%`,
  );
  $(".calories").style.setProperty(
    "--pct",
    `${Math.min(100, (state.calories / calorieGoal) * 100)}%`,
  );
  $(".water").style.setProperty(
    "--pct",
    `${Math.min(100, (state.water / 8) * 100)}%`,
  );
}
function renderToday() {
  const meals = mealPlan();
  $("#date-label").textContent = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    month: "short",
    day: "numeric",
  })
    .format(now)
    .toUpperCase();
  $("#today-kicker").textContent =
    `${dayName} / ${state.phase === "foundation" ? "FOUNDATION WEEK" : "STRENGTH BLOCK"}`;
  $("#workout-kicker").textContent =
    state.phase === "foundation"
      ? "19:30 • FULL-BODY RE-ENTRY"
      : "19:30 • EDITABLE STRENGTH SESSION";
  $("#timeline").innerHTML = meals
    .map(
      (x) =>
        `<button class="time-item ${x.id === "preworkout" ? "focus" : ""} ${state.completed.includes(idFor(x)) ? "done" : ""}" data-task="${x.id}"><time>${x.time}</time><span class="timeline-dot">${state.completed.includes(idFor(x)) ? "✓" : ""}</span><strong>${x.title}</strong><small>${x.detail}</small></button>`,
    )
    .join("");
  $("#workout-list").innerHTML = sessionExercises()
    .map(
      (x, i) =>
        `<label><input type="checkbox" data-exercise="${i}" ${state.exerciseChecks[x.name] ? "checked" : ""}><span>${x.name}<small class="exercise-note">${x.note || "Custom exercise"}</small></span><em>${x.sets || "3 × 8–10"}</em></label>`,
    )
    .join("");
  $("#meal-chart").innerHTML = meals
    .filter((x) => x.kind !== "workout")
    .map(
      (x) =>
        `<div class="meal-row"><time>${x.time}</time><div><strong>${x.title}</strong><p>${x.detail}</p></div><button class="log-plan" data-plan="${x.id}">${state.completed.includes(idFor(x)) ? "Logged" : x.kind === "home" ? "Log actual meal" : "Log this"}</button></div>`,
    )
    .join("");
}
function renderLog() {
  $("#weight-input").value = state.weight;
  $("#streak").textContent = `${state.streak} days`;
  $("#food-log").innerHTML = state.logs.length
    ? state.logs
        .map(
          (x, i) =>
            `<div class="log-entry"><span>${x.name}<small> · ${x.mealType || x.portion || "Meal"}${x.estimated ? " · AI estimate" : ""}</small></span><b>${x.protein || 0}g · ${x.calories} kcal</b><button class="remove-log" data-log="${i}" aria-label="Delete ${x.name}">×</button></div>`,
        )
        .join("")
    : '<p class="muted">No meals logged today.</p>';
  const progress = $("#food-progress");
  if (progress)
    progress.innerHTML = `<div><small>PROTEIN TODAY</small><strong>${state.protein}g <span class="muted">/ ${proteinGoal}g</span></strong></div><div><small>CALORIES TODAY</small><strong>${state.calories.toLocaleString()} <span class="muted">/ ${calorieGoal.toLocaleString()}</span></strong></div><div><small>MEALS LOGGED</small><strong>${state.logs.filter((x) => x.mealType).length} <span class="muted">actual meals</span></strong></div>`;
}
function renderWeightTrend() {
  const chart = $("#weight-chart");
  const history = state.weightHistory
    .map((entry) => ({ ...entry, value: Number(entry.value) }))
    .filter((entry) => Number.isFinite(entry.value))
    .slice(-8);
  const currentWeight = Number(state.weight);
  const remaining = Math.max(0, 70 - currentWeight);
  $("#current-weight").textContent = `${currentWeight.toFixed(1)} kg`;
  $("#hero-weight").innerHTML = `${currentWeight.toFixed(1)} <small>kg</small>`;
  $("#hero-gap").textContent =
    `${remaining > 0 ? "+" : ""}${remaining.toFixed(1)} kg mission`;
  $("#profile-weight").textContent =
    `${currentWeight.toFixed(1)} kg → 70 kg • Commercial gym`;
  if (history.length < 2) {
    $("#weight-pace").textContent = "Log weekly";
    chart.innerHTML =
      '<text x="50%" y="50%" text-anchor="middle" fill="#969ba5" font-size="15">Log two weigh-ins to see your trend</text>';
    return;
  }
  const values = history.map((entry) => entry.value);
  const min = Math.min(...values) - 0.25;
  const max = Math.max(...values) + 0.25;
  const range = Math.max(max - min, 0.5);
  const points = history.map((entry, index) => {
    const x = 20 + (index * 500) / Math.max(1, history.length - 1);
    const y = 155 - ((entry.value - min) / range) * 120;
    return [x.toFixed(1), y.toFixed(1)];
  });
  const line = points
    .map((point, index) => `${index ? "L" : "M"}${point.join(" ")}`)
    .join(" ");
  const area = `${line} L520 180 L20 180 Z`;
  chart.innerHTML = `<defs><linearGradient id="weight-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#bbff24" stop-opacity=".32"/><stop offset="1" stop-color="#bbff24" stop-opacity="0"/></linearGradient></defs><path fill="url(#weight-fill)" d="${area}"/><path fill="none" stroke="#bbff24" stroke-width="3" d="${line}"/><circle cx="${points.at(-1)[0]}" cy="${points.at(-1)[1]}" r="5" fill="#bbff24"/>`;
  const change = values.at(-1) - values.at(-2);
  $("#weight-pace").textContent =
    `${change >= 0 ? "+" : ""}${change.toFixed(1)} kg last log`;
}
function renderMood() {
  $$(".moods button").forEach((button) =>
    button.classList.toggle("active", button.dataset.mood === state.mood),
  );
}
function renderPlan() {
  const f = focusOf(),
    isFoundation = state.phase === "foundation";
  $("#phase-label").textContent = isFoundation
    ? `TWO-DAY RETURN • ${state.foundationSessions}/2 SESSIONS LOGGED`
    : "STRENGTH BLOCK • ADAPTIVE";
  $("#phase-copy").textContent = isFoundation
    ? "Full body A, then full body B on the next day. Keep both controlled; after that, shift straight into the strength split."
    : "The upcoming order changes from what you logged, while keeping push, pull, legs, abs and stamina in the week.";
  $("#custom-focus").textContent = f.length ? f.join(" + ") : "Full body";
  $("#editable-workout-list").innerHTML = sessionExercises()
    .map(
      (x, i) =>
        `<label><span>${x.name}<small class="exercise-note">${x.focus} focus · ${x.note || "custom"}</small></span><em>${x.sets || "3 × 8–10"}</em><button class="remove-exercise" data-remove-exercise="${i}">Remove</button></label>`,
    )
    .join("");
  $("#plan-rule").textContent = f.includes("chest")
    ? "Chest work logged: the generator will schedule lower body next."
    : f.includes("lower")
      ? "Lower work logged: the generator will schedule pull next."
      : "Choose an exercise. The generator uses its focus to order the following sessions.";
  let cards = isFoundation
    ? [
        {
          name: "Today • Full body A",
          detail:
            "Leg press · flat bench · pulldown · ham curl · shoulder press · abs",
        },
        {
          name: "Tomorrow • Full body B",
          detail:
            "Back squat · incline bench · cable row · leg extension · face pull · abs",
        },
        {
          name: "Then • Push strength",
          detail: "Bench · incline press · shoulder press · triceps · abs",
        },
        {
          name: "Then • Pull + easy run",
          detail:
            "Pulldown/pull-up · row · face pull · biceps · 15–20 min easy run",
        },
        {
          name: "Then • Legs + abs",
          detail: "Squat · leg press · ham curl · calves · abs",
        },
      ]
    : state.nextSessions.length
      ? state.nextSessions
      : upcoming();
  if (state.pendingCoachSession) {
    cards = [
      {
        name: state.pendingCoachSession.name,
        detail: state.pendingCoachSession.exercises
          .map((exercise) => exercise.name)
          .join(" · "),
        coachSuggested: true,
      },
      ...cards,
    ];
  }
  $("#split-grid").innerHTML = cards
    .map(
      (x, i) =>
        `<article class="card day-card ${i === 0 ? "featured" : ""}"><p class="day">${i === 0 ? "NEXT" : `SESSION ${i + 1}`}</p><h2>${x.name}</h2><ul>${x.detail
          .split(" · ")
          .map((a) => `<li>${a}</li>`)
          .join(
            "",
          )}</ul><button class="${i === 0 ? "primary" : "secondary"}" ${x.coachSuggested ? "data-use-coach-session" : ""}>${x.coachSuggested ? "Use coach session" : i === 0 ? (isFoundation ? "Today’s session" : "Next up") : "Planned"}</button></article>`,
    )
    .join("");
}
function render() {
  renderTotals();
  renderToday();
  renderLog();
  renderWeightTrend();
  renderMood();
  renderPlan();
}
function logFood(x, portion = "Planned") {
  const key = idFor(x);
  if (state.completed.includes(key)) return toast("Already logged.");
  state.protein += x.protein || 0;
  state.calories += x.calories || 0;
  state.logs.unshift({
    name: x.title,
    portion,
    protein: x.protein || 0,
    calories: x.calories || 0,
    key,
  });
  state.completed.push(key);
  state.streak = Math.max(1, state.streak);
  save();
  render();
  toast(`${x.title} logged.`);
}
function deleteLog(i) {
  const x = state.logs[i];
  state.protein = Math.max(0, state.protein - (x.protein || 0));
  state.calories = Math.max(0, state.calories - (x.calories || 0));
  state.logs.splice(i, 1);
  if (x.key) state.completed = state.completed.filter((k) => k !== x.key);
  if (x.mealType && !state.logs.some((log) => log.mealType === x.mealType))
    state.completed = state.completed.filter(
      (k) => k !== `plan-${x.mealType.toLowerCase()}`,
    );
  save();
  render();
  toast("Logged meal removed.");
}
function setView(id) {
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === id));
  $$("[data-view]").forEach((b) =>
    b.classList.toggle("active", b.dataset.view === id),
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function openExercisePicker() {
  const modal = $("#modal");
  modal.showModal();
  $("#modal-content").innerHTML =
    '<p class="eyebrow lime">ADD TO TODAY’S SESSION</p><h2>Search exercises</h2><input class="exercise-search" id="exercise-search" placeholder="Search chest, row, leg…" autofocus><div class="modal-list" id="exercise-results"></div>';
  const draw = (q) =>
    ($("#exercise-results").innerHTML =
      library
        .filter(
          (x) =>
            x.name.toLowerCase().includes(q.toLowerCase()) ||
            x.focus.includes(q.toLowerCase()),
        )
        .map(
          (x, i) =>
            `<button data-library="${library.indexOf(x)}"><strong>${x.name}</strong><small> · ${x.focus}</small></button>`,
        )
        .join("") || '<p class="muted">No matching exercise.</p>');
  draw("");
  $("#exercise-search").oninput = (e) => draw(e.target.value);
  $("#exercise-results").onclick = (e) => {
    const b = e.target.closest("[data-library]");
    if (!b) return;
    const x = library[Number(b.dataset.library)];
    if (state.currentExercises.some((v) => v.name === x.name))
      return toast("Already in today’s session.");
    state.currentExercises.push({
      ...x,
      sets: "3 × 8–10",
      note: "Added by you",
    });
    save();
    modal.close();
    render();
    toast(
      `${x.name} added. Your list is preserved; regenerate updates only upcoming days.`,
    );
  };
}
$$("[data-view]").forEach((b) =>
  b.addEventListener("click", () => setView(b.dataset.view)),
);
$(".mobile-menu").onclick = () => toast("Use the bottom navigation on mobile.");
$("#timeline").onclick = (e) => {
  const b = e.target.closest(".time-item");
  if (!b) return;
  const x = mealPlan().find((v) => v.id === b.dataset.task);
  if (x.kind === "workout") return setView("plan");
  if (x.kind === "home") {
    setView("food");
    $("#meal-type").value = x.id[0].toUpperCase() + x.id.slice(1);
    return;
  }
  logFood(x);
};
$("#meal-chart").onclick = (e) => {
  const b = e.target.closest("[data-plan]");
  if (!b) return;
  const x = mealPlan().find((v) => v.id === b.dataset.plan);
  if (x.kind === "home") {
    $("#meal-type").value = x.id[0].toUpperCase() + x.id.slice(1);
    $("#meal-description").focus();
    return;
  }
  logFood(x);
};
$("#food-log").onclick = (e) => {
  const b = e.target.closest("[data-log]");
  if (b) deleteLog(Number(b.dataset.log));
};
$$("[data-water]").forEach(
  (b) =>
    (b.onclick = () => {
      state.water = Math.min(8, state.water + Number(b.dataset.water));
      state.streak = Math.max(1, state.streak);
      save();
      render();
      toast("Hydration logged");
    }),
);
$("#workout-list").onchange = (event) => {
  const input = event.target.closest("[data-exercise]");
  if (!input) return;
  const exercise = sessionExercises()[Number(input.dataset.exercise)];
  state.exerciseChecks[exercise.name] = input.checked;
  save();
  toast(`${exercise.name} ${input.checked ? "checked" : "unchecked"}.`);
};
$$(".moods button").forEach(
  (b) =>
    (b.onclick = () => {
      state.mood = b.dataset.mood;
      save();
      renderMood();
      toast(`Feeling ${b.dataset.mood.toLowerCase()} — logged.`);
    }),
);
$("#start-workout").onclick = () => {
  const modal = $("#modal"),
    setCount = (x) =>
      Math.max(1, Number(String(x.sets || "").match(/^\d+/)?.[0]) || 1);
  modal.showModal();
  $("#modal-content").innerHTML =
    `<p class="eyebrow lime">${state.phase === "foundation" ? "FULL-BODY RETURN" : "STRENGTH SESSION"}</p><h2>Log every set you completed.</h2><p class="muted">Each row is one set. Example: 40 kg × 10, then 50 kg × 10, then 60 kg × 10.</p><div class="session-log">${sessionExercises()
      .map(
        (x, i) =>
          `<div class="session-exercise"><strong>${x.name}</strong><small>${x.sets}</small>${Array.from({ length: setCount(x) }, (_, set) => `<div class="set-log"><span>Set ${set + 1}</span><input data-load="${i}-${set}" inputmode="decimal" placeholder="kg"><input data-reps="${i}-${set}" inputmode="numeric" placeholder="reps"><select data-rir="${i}-${set}"><option value="">effort</option><option>3 RIR</option><option>2 RIR</option><option>1 RIR</option><option>0 RIR / failure</option></select></div>`).join("")}</div>`,
      )
      .join(
        "",
      )}</div><button class="primary full" id="finish-session">Save session</button>`;
  $("#finish-session").onclick = () => {
    // Capture the plan that was on screen before foundation progression changes it.
    // Otherwise a Full Body A log is incorrectly compared with Full Body B.
    const plannedExercises = sessionExercises().map((x) => ({
      name: x.name,
      focus: x.focus,
      sets: x.sets,
      note: x.note,
    }));
    const exercises = plannedExercises
      .map((x, i) => {
        const sets = Array.from({ length: setCount(x) }, (_, set) => ({
          load: modal.querySelector(`[data-load="${i}-${set}"]`).value,
          reps: modal.querySelector(`[data-reps="${i}-${set}"]`).value,
          effort: modal.querySelector(`[data-rir="${i}-${set}"]`).value,
        })).filter((set) => set.load || set.reps || set.effort);
        return { name: x.name, focus: x.focus, plannedSets: x.sets, sets };
      })
      .filter((x) => x.sets.length);
    if (!exercises.length)
      return toast(
        "Log at least one set, or close this if you skipped training.",
      );
    state.workoutLogs.unshift({
      date: new Date().toISOString(),
      phase: state.phase,
      plannedExercises,
      exercises,
    });
    modal.close();
    if (!state.completed.includes("workout-session")) {
      state.completed.push("workout-session");
      if (state.phase === "foundation") {
        state.foundationSessions = Math.min(2, state.foundationSessions + 1);
        if (state.foundationSessions === 1)
          state.currentExercises = fullBodyB.map((x) => ({ ...x }));
      }
    }
    state.streak = Math.max(1, state.streak);
    save();
    render();
    toast(
      state.foundationSessions === 2
        ? "Session saved. Your coach can now build the strength block."
        : "Session saved. Tomorrow is Full Body B.",
    );
  };
};
$("#add-exercise").onclick = openExercisePicker;
$("#editable-workout-list").onclick = (e) => {
  const b = e.target.closest("[data-remove-exercise]");
  if (!b) return;
  state.currentExercises.splice(Number(b.dataset.removeExercise), 1);
  save();
  render();
  toast("Exercise removed. The rest of your session stays intact.");
};
$("#split-grid").onclick = (e) => {
  if (!e.target.closest("[data-use-coach-session]")) return;
  const session = state.pendingCoachSession;
  if (!session) return;
  state.currentExercises = session.exercises.map((exercise) => ({
    name: exercise.name,
    focus: exercise.focus || "custom",
    sets: exercise.sets || "3 × 8–10",
    note: exercise.note || "Approved coach session",
  }));
  state.pendingCoachSession = null;
  save();
  render();
  toast("Coach session loaded. Review it before starting.");
};
$("#regenerate-plan").onclick = () => {
  if (state.phase === "foundation" && state.foundationSessions < 2)
    return toast(
      `Log ${2 - state.foundationSessions} full-body sessions before starting strength.`,
    );
  if (state.phase === "foundation") {
    state.phase = "strength";
    state.currentExercises = pushStrength.map((x) => ({ ...x }));
  }
  state.nextSessions = upcoming();
  save();
  render();
  toast("Strength block regenerated from your current exercise focus.");
};
$("#log-weight").onclick = () => setView("progress");
$("#save-weight").onclick = () => {
  const weight = Number($("#weight-input").value);
  if (!Number.isFinite(weight) || weight < 40 || weight > 120)
    return toast("Enter a realistic morning weight.");
  state.weight = weight.toFixed(1);
  const existing = state.weightHistory.findIndex(
    (entry) => entry.date === activeDate,
  );
  const entry = { date: activeDate, value: weight };
  if (existing >= 0) state.weightHistory[existing] = entry;
  else state.weightHistory.push(entry);
  save();
  renderWeightTrend();
  toast(`Weigh-in saved: ${state.weight} kg`);
};
$("#check-in").onclick = () => {
  const m = $("#modal");
  m.showModal();
  $("#modal-content").innerHTML =
    '<p class="eyebrow lime">DAILY CHECK-IN</p><h2>Keep this honest.</h2><div class="modal-list"><button data-check="Digestion was fine">Digestion was fine</button><button data-check="Low energy today">Low energy today</button><button data-check="Sleep needs work">Sleep needs work</button></div>';
  $$("[data-check]", m).forEach(
    (b) =>
      (b.onclick = () => {
        m.close();
        toast(b.dataset.check + " — noted.");
      }),
  );
};
$(".close").onclick = () => $("#modal").close();
$("#log-meal").onclick = async () => {
  const description = $("#meal-description").value.trim(),
    mealType = $("#meal-type").value,
    button = $("#log-meal");
  if (!description)
    return toast("Describe what you ate and rough portions first.");
  if (!window.FORGE?.estimateMeal)
    return toast("Sign in before asking for an estimate.");
  button.disabled = true;
  button.textContent = "Estimating…";
  try {
    const estimate = await window.FORGE.estimateMeal(description, mealType),
      protein = Math.round(Number(estimate.protein)),
      calories = Math.round(Number(estimate.calories));
    if (
      !Number.isFinite(protein) ||
      !Number.isFinite(calories) ||
      protein < 1 ||
      calories < 50
    )
      throw new Error(
        "That estimate was unreliable. Add portions such as rotis, bowls, cups, paneer or oil and try again.",
      );
    const log = {
      name: estimate.name || description,
      mealType,
      description,
      key: `meal-${Date.now()}`,
      estimated: true,
      protein,
      calories,
    };
    state.protein += log.protein;
    state.calories += log.calories;
    state.logs.unshift(log);
    const planKey = `plan-${mealType.toLowerCase()}`;
    if (!state.completed.includes(planKey)) state.completed.push(planKey);
    state.streak = Math.max(1, state.streak);
    save();
    render();
    $("#meal-description").value = "";
    toast(`${log.name}: ~${log.protein}g protein, ~${log.calories} kcal`);
  } catch (error) {
    toast(error.message || "Could not estimate that meal.");
  } finally {
    button.disabled = false;
    button.textContent = "Estimate & log this meal";
  }
};
$("#warmup").onclick = () => toast("Warm-up timer is ready when you need it.");
window.FORGE = {
  getState: () => state,
  notify: toast,
  hydrate: (payload) => {
    // A snapshot is stored under its calendar day. Never let an old payload
    // resurrect yesterday's meals, mood, ticks or workout on a new day.
    if (payload?.activeDate && payload.activeDate !== activeDate) return;
    Object.assign(state, payload, { activeDate });
    reconcileHomeMeals();
    // Loading cloud state must not emit a save event: that used to create a
    // second competing write during sign-in and could restore stale state.
    localStorage.setItem("forge-state", JSON.stringify(state));
    render();
  },
  showCoachPlan: (plan) => {
    const m = $("#modal");
    m.showModal();
    const box = $("#modal-content");
    box.replaceChildren();
    const add = (tag, text, className = "") => {
      const el = document.createElement(tag);
      el.textContent = text;
      el.className = className;
      box.append(el);
    };
    add("p", "YOUR AI COACH", "eyebrow lime");
    add("h2", plan.summary || "Plan updated");
    if (plan.generatedAt)
      add(
        "p",
        `Gemini reviewed your saved logs • ${plan.generatedAt}`,
        "muted",
      );
    if (plan.tomorrow_workout) {
      const workout =
        typeof plan.tomorrow_workout === "string"
          ? plan.tomorrow_workout
          : [plan.tomorrow_workout.name, plan.tomorrow_workout.focus]
              .filter(Boolean)
              .join(" — ");
      if (workout) add("p", workout, "muted");
    }
    if (Array.isArray(plan.meal_timeline) && plan.meal_timeline.length) {
      add("h3", "Tomorrow’s food timing");
      plan.meal_timeline.forEach((item) =>
        add(
          "p",
          typeof item === "string"
            ? item
            : `${item.time || ""}${item.time ? " — " : ""}${item.meal || item.detail || "Meal guidance"}`,
          "muted",
        ),
      );
    }
    const adjustments = Array.isArray(plan.adjustments)
      ? plan.adjustments
      : plan.adjustments
        ? [plan.adjustments]
        : [];
    if (adjustments.length) {
      add("h3", "Coach adjustments");
      adjustments.forEach((item) => add("p", `• ${item}`, "muted"));
    }
    if (Array.isArray(plan.warnings) && plan.warnings.length) {
      add("h3", "Watch-outs");
      plan.warnings.forEach((item) => add("p", `• ${item}`, "muted"));
    }
    if (
      Array.isArray(plan.next_session?.exercises) &&
      plan.next_session.exercises.length
    ) {
      const button = document.createElement("button");
      button.className = "primary full";
      button.textContent = "Queue this coach session";
      button.onclick = () => {
        window.FORGE.applyCoachSession(plan.next_session);
        m.close();
      };
      box.append(button);
    }
  },
  applyCoachSession: (session) => {
    state.pendingCoachSession = session;
    save();
    render();
    toast("Coach session queued. Open Plan to review and use it.");
  },
};
render();
