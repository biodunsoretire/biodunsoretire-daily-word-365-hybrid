import { DEEP_STUDY_365, getDailyReading, getWeeklyMemoryTarget } from "./data/programme-365.mjs";

const $ = (id) => document.getElementById(id);
const KEYS = {
  planDay: "dw365-hybrid-plan-day",
  studyDay: "dw365-hybrid-study-day",
  memoryWeek: "dw365-hybrid-memory-week",
  completed: "dw365-hybrid-completed-days",
};
const readNumber = (key, fallback, min, max) => {
  const value = Number(localStorage.getItem(key));
  return Number.isInteger(value) && value >= min && value <= max ? value : fallback;
};
let planDay = readNumber(KEYS.planDay, 1, 1, 365);
let studyDay = readNumber(KEYS.studyDay, 1, 1, 365);
let memoryWeek = readNumber(KEYS.memoryWeek, 1, 1, 53);
let completed = new Set();
let memoryRequestToken = 0;
try {
  const saved = JSON.parse(localStorage.getItem(KEYS.completed) || "[]");
  if (Array.isArray(saved)) completed = new Set(saved.filter(day => Number.isInteger(day) && day >= 1 && day <= 365));
} catch (_) {}

const status = (message) => { $("programme-status").textContent = message; };
const saveNumber = (key, value) => localStorage.setItem(key, String(value));

function renderHomeSummary() {
  const host = $("home-daily-summary");
  if (!host) return;
  const readings = getDailyReading(planDay).map(item => `${item.name} ${item.c}`).join(" · ");
  const study = DEEP_STUDY_365[studyDay - 1];
  const memory = getWeeklyMemoryTarget(memoryWeek);
  host.textContent = `Reading Plan · Day ${planDay}: ${readings}. Deep Study · Day ${studyDay}: ${study.book} ${study.chap}. Memory Verse · Week ${memoryWeek}: ${memory.book} ${memory.chap}:${memory.verse}.`;
}

function openReference(book, chapter, verse = 1) {
  window.DailyWordHybridNavigation?.show("bible");
  const reader = window.DailyWordHybridReader;
  if (!reader || typeof reader.openReference !== "function") {
    status("The Bible Reader is still preparing. Please try again in a moment.");
    return;
  }
  reader.openReference(book, chapter, verse).catch(error => {
    status(error && error.message ? error.message : "The selected passage could not be opened.");
  });
}
function openDeepStudyReference(book, chapter, verse, day) {
  window.DailyWordHybridNavigation?.show("deep-study");
  const deepReader = window.DailyWordHybridDeepStudy;
  if (!deepReader || typeof deepReader.open !== "function") {
    status("The Deep Study Reader is still preparing. Please try again in a moment.");
    return;
  }
  deepReader.open({ book, chapter, verse, day, pillar: DEEP_STUDY_365[day - 1]?.pillar || "" }).catch(error => {
    status(error && error.message ? error.message : "The Deep Study passage could not be opened.");
  });
}

function renderPlan() {
  $("plan-day-label").textContent = `Day ${planDay} of 365`;
  $("plan-day-prev").disabled = planDay === 1;
  $("plan-day-next").disabled = planDay === 365;
  const readings = getDailyReading(planDay);
  const host = $("plan-reading-list");
  host.replaceChildren();
  readings.forEach((reading, index) => {
    const item = document.createElement("div");
    item.className = "programme-item";
    const label = document.createElement("strong");
    label.textContent = `${reading.tag} · ${reading.name} ${reading.c}`;
    const open = document.createElement("button");
    open.type = "button";
    open.textContent = "Read chapter";
    open.addEventListener("click", () => openReference(reading.name, reading.c, 1));
    item.append(label, open);
    host.append(item);
  });
  $("plan-day-complete").checked = completed.has(planDay);
  $("plan-completion-count").textContent = `${completed.size} of 365 completed`;
  renderHomeSummary();
}

function renderStudy() {
  const entry = DEEP_STUDY_365[studyDay - 1];
  $("study-day-label").textContent = `Day ${studyDay} of 365`;
  $("study-day-prev").disabled = studyDay === 1;
  $("study-day-next").disabled = studyDay === 365;
  $("study-theme").textContent = entry.pillar;
  $("study-reference").textContent = `${entry.book} ${entry.chap} · Anchor verse ${entry.anchorVerse}`;
  $("study-open").onclick = () => openDeepStudyReference(entry.book, entry.chap, entry.anchorVerse, studyDay);
  renderHomeSummary();
}

async function renderMemory() {
  const token = ++memoryRequestToken;
  const requestedWeek = memoryWeek;
  const target = getWeeklyMemoryTarget(requestedWeek);
  $("memory-week-label").textContent = `Week ${memoryWeek} of 53`;
  $("memory-week-prev").disabled = memoryWeek === 1;
  $("memory-week-next").disabled = memoryWeek === 53;
  $("memory-source").textContent = `From Sunday Deep Study · Day ${target.sundayDay}`;
  $("memory-reference").textContent = `${target.book} ${target.chap}:${target.verse} (KJV)`;
  $("memory-verse-text").textContent = "Loading the weekly memory verse…";
  $("memory-open").onclick = () => openReference(target.book, target.chap, target.verse);
  try {
    let reader = window.DailyWordHybridReader;
    for (let attempt = 0; (!reader || typeof reader.getVerseText !== "function") && attempt < 30; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
      reader = window.DailyWordHybridReader;
    }
    if (!reader || typeof reader.getVerseText !== "function") throw new Error("The offline Bible Reader is not ready yet.");
    const verse = await reader.getVerseText(target.book, target.chap, target.verse);
    if (token !== memoryRequestToken || requestedWeek !== memoryWeek) return;
    $("memory-verse-text").textContent = verse;
  } catch (error) {
    if (token !== memoryRequestToken) return;
    $("memory-verse-text").textContent = error && error.message ? error.message : "The memory verse text could not be loaded.";
  }
}

function changePlan(delta) {
  planDay = Math.max(1, Math.min(365, planDay + delta));
  saveNumber(KEYS.planDay, planDay);
  renderPlan();
}
function changeStudy(delta) {
  studyDay = Math.max(1, Math.min(365, studyDay + delta));
  saveNumber(KEYS.studyDay, studyDay);
  renderStudy();
}
function changeMemory(delta) {
  memoryWeek = Math.max(1, Math.min(53, memoryWeek + delta));
  saveNumber(KEYS.memoryWeek, memoryWeek);
  renderMemory();
}

$("plan-day-prev").addEventListener("click", () => changePlan(-1));
$("plan-day-next").addEventListener("click", () => changePlan(1));
$("study-day-prev").addEventListener("click", () => changeStudy(-1));
$("study-day-next").addEventListener("click", () => changeStudy(1));
$("memory-week-prev").addEventListener("click", () => changeMemory(-1));
$("memory-week-next").addEventListener("click", () => changeMemory(1));
$("plan-day-complete").addEventListener("change", event => {
  if (event.target.checked) completed.add(planDay);
  else completed.delete(planDay);
  localStorage.setItem(KEYS.completed, JSON.stringify([...completed].sort((a,b) => a-b)));
  renderPlan();
  status(event.target.checked ? `Day ${planDay} marked complete.` : `Day ${planDay} marked incomplete.`);
});

renderPlan();
renderStudy();
renderMemory();
