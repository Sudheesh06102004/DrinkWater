const cupsContainer = document.getElementById("cups");
const percentageEl = document.getElementById("percentage");
const remainedEl = document.getElementById("remained");
const vesselFill = document.getElementById("vesselFill");
const goalInput = document.getElementById("goalInput");
const cupSizeInput = document.getElementById("cupSizeInput");
const setGoalBtn = document.getElementById("setGoalBtn");
const resetBtn = document.getElementById("resetBtn");

const STORAGE_KEY = "hydrate-tracker-state";

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.goalLiters && saved.cupSizeMl) {
      return {
        goalLiters: saved.goalLiters,
        cupSizeMl: saved.cupSizeMl,
        filledFlags: Array.isArray(saved.filledFlags) ? saved.filledFlags : [],
      };
    }
  } catch (e) {
    /* fall through to defaults */
  }
  return { goalLiters: 2, cupSizeMl: 250, filledFlags: [] };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function totalCups() {
  return Math.max(1, Math.round((state.goalLiters * 1000) / state.cupSizeMl));
}

function filledCount() {
  return state.filledFlags.filter(Boolean).length;
}

function renderCups() {
  cupsContainer.innerHTML = "";
  const total = totalCups();
  // Keep the flags array in sync with the current number of glasses.
  state.filledFlags.length = total;
  for (let i = 0; i < total; i++) {
    if (typeof state.filledFlags[i] !== "boolean") state.filledFlags[i] = false;
  }

  for (let i = 0; i < total; i++) {
    const cup = document.createElement("div");
    cup.className = "cup-small";
    cup.textContent = `${state.cupSizeMl} ml`;
    if (state.filledFlags[i]) cup.classList.add("full");
    cup.addEventListener("click", () => onCupClick(i));
    cupsContainer.appendChild(cup);
  }
}

function onCupClick(index) {
  // Each glass toggles independently — filling or emptying it immediately
  // updates the main vessel's level.
  state.filledFlags[index] = !state.filledFlags[index];
  saveState();
  renderCups();
  updateVessel();
}

function updateVessel() {
  const total = totalCups();
  const filled = filledCount();
  const ratio = total === 0 ? 0 : filled / total;
  const percent = Math.round(ratio * 100);
  const litersFilled = (filled * state.cupSizeMl) / 1000;
  const litersLeft = Math.max(0, state.goalLiters - litersFilled);

  percentageEl.textContent = `${percent}%`;
  remainedEl.textContent =
    litersLeft <= 0
      ? "Goal reached 🎉"
      : `${litersLeft.toFixed(2)} L left`;

  const offset = Math.min(100, Math.max(0, ratio * 100));
  vesselFill.style.height = `${offset}%`;
}

setGoalBtn.addEventListener("click", () => {
  const goal = parseFloat(goalInput.value);
  const cupSize = parseFloat(cupSizeInput.value);
  if (!goal || goal <= 0 || !cupSize || cupSize <= 0) return;

  state.goalLiters = goal;
  state.cupSizeMl = cupSize;
  state.filledFlags = [];
  saveState();
  renderCups();
  updateVessel();
});

resetBtn.addEventListener("click", () => {
  state.filledFlags = state.filledFlags.map(() => false);
  saveState();
  renderCups();
  updateVessel();
});

// Initialize inputs from saved state, then render.
goalInput.value = state.goalLiters;
cupSizeInput.value = state.cupSizeMl;
renderCups();
updateVessel();