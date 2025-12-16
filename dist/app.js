import { estimateRealityTime } from "./calculator.js";

/* =========================
   DOM ELEMENTS
========================= */
const form = document.getElementById("estimator-form");
const calculateBtn = document.getElementById("calculateBtn");
const errorEl = document.getElementById("formError");

const adjustedHoursEl = document.getElementById("adjustedHours");
const calendarRangeEl = document.getElementById("calendarRange");
const hoursRangeEl = document.getElementById("hoursRange");
const weeksEstimateEl = document.getElementById("weeksEstimate");
const daysEstimateEl = document.getElementById("daysEstimate");
const driverNotesEl = document.getElementById("driverNotes");

/* =========================
   STORAGE
========================= */
const STORAGE_KEY = "realityTimeEstimatorInputs";

/* =========================
   HELPERS
========================= */
function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  return num.toFixed(num >= 10 ? 1 : 2);
}

/* =========================
   UI UPDATE
========================= */
function updateResults(result) {
  adjustedHoursEl.textContent = `${formatNumber(result.adjustedHours)} hrs`;
  hoursRangeEl.textContent = `${formatNumber(result.lowHours)}–${formatNumber(result.highHours)} hrs`;

  weeksEstimateEl.textContent = `${formatNumber(result.weeks)} weeks`;
  daysEstimateEl.textContent = `${Math.ceil(result.days)} days`;
  calendarRangeEl.textContent = `${Math.ceil(result.days)} days (${formatNumber(result.weeks)} wks)`;

  driverNotesEl.textContent = result.drivers;
}

/* =========================
   INPUT HANDLING
========================= */
function getInputs() {
  const data = new FormData(form);
  return {
    idealHours: Number(data.get("idealHours")),
    hoursPerDay: Number(data.get("hoursPerDay")),
    daysPerWeek: Number(data.get("daysPerWeek")),
    interruptionLevel: Number(data.get("interruptionLevel")),
    familiarity: data.get("familiarity"),
    reworkFrequency: Number(data.get("reworkFrequency")),
    mentalDifficulty: Number(data.get("mentalDifficulty")),
  };
}

function setInputs(inputs) {
  if (!inputs) return;
  Object.entries(inputs).forEach(([key, value]) => {
    const field = form.elements[key];
    if (field) field.value = value;
  });
}

/* =========================
   STORAGE HELPERS
========================= */
function saveInputs(inputs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs));
}

function loadInputs() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/* =========================
   VALIDATION
========================= */
function validate(inputs) {
  if (!inputs.idealHours || !inputs.hoursPerDay || !inputs.daysPerWeek) {
    return "Please fill in the core time inputs.";
  }

  if (
    inputs.idealHours <= 0 ||
    inputs.hoursPerDay <= 0 ||
    inputs.daysPerWeek <= 0
  ) {
    return "Time inputs must be greater than zero.";
  }

  return "";
}

function clearError() {
  errorEl.textContent = "";
}

function showError(message) {
  errorEl.textContent = message;
}

/* =========================
   MAIN ACTION
========================= */
function handleCalculate() {
  const inputs = getInputs();
  const validationMessage = validate(inputs);

  if (validationMessage) {
    showError(validationMessage);
    return;
  }

  clearError();
  saveInputs(inputs);

  try {
    const result = estimateRealityTime(inputs);
    updateResults(result);
  } catch (err) {
    showError(err.message || "Something went wrong while calculating.");
  }
}

/* =========================
   EVENTS
========================= */
calculateBtn.addEventListener("click", handleCalculate);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  handleCalculate();
});

/* =========================
   INIT (LOAD MEMORY)
========================= */
window.addEventListener("DOMContentLoaded", () => {
  const savedInputs = loadInputs();
  if (savedInputs) {
    setInputs(savedInputs);
    handleCalculate();
  }
});

/* =========================
   PWA: SERVICE WORKER
========================= */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js");
  });
}
