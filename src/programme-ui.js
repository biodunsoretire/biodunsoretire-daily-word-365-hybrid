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
let activeMemoryText = "";
let activePlanIndex = 0;
let activePlanVerses = [];
let planAudioPaused = false;
const planAudioPlugin = window.Capacitor?.Plugins?.DailyWordTts || null;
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
  const widget = window.Capacitor?.Plugins?.DailyWordTts;
  if (widget?.updateWidget) widget.updateWidget({
    reading: `Day ${planDay} · ${readings}`,
    study: `Deep Study · Day ${studyDay} · ${study.book} ${study.chap}`,
    memoryReference: `Week ${memoryWeek} · ${memory.book} ${memory.chap}:${memory.verse}`,
    memoryVerse: activeMemoryText
  }).catch(() => {});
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


async function openPlanChapter(index) {
  if (planAudioPlugin) { try { await planAudioPlugin.stop(); } catch {} }
  planAudioPaused = false;
  $("plan-reader-pause").textContent = "Pause";
  const readings = getDailyReading(planDay);
  if (index < 0 || index >= readings.length) return;
  activePlanIndex = index;
  const reading = readings[index];
  const dashboard = $("programme-dashboard");
  const readerPanel = $("plan-chapter-reader");
  const host = $("plan-reader-verses");
  const title = $("plan-reader-title");
  const status = $("plan-reader-status");
  if (!dashboard || !readerPanel || !host || !title || !status) return;
  dashboard.hidden = true;
  readerPanel.hidden = false;
  title.textContent = `${reading.name} ${reading.c}`;
  host.replaceChildren();
  status.textContent = "Loading the offline chapter…";
  $("plan-reader-prev").disabled = index === 0;
  $("plan-reader-next").disabled = index === readings.length - 1;
  try {
    const verses = await window.DailyWordHybridReader.getChapterVerses(reading.name, reading.c);
    activePlanVerses = verses.filter(row => row.verse);
    const fragment = document.createDocumentFragment();
    verses.forEach(row => {
      if (row.sectionHeading) {
        const heading = document.createElement("h3");
        heading.className = "verse-heading";
        heading.textContent = row.sectionHeading;
        fragment.append(heading);
      }
      if (!row.verse) return;
      const verse = document.createElement("p");
      verse.className = "deep-study-verse";
      const number = document.createElement("sup");
      number.className = "deep-study-verse-number";
      number.textContent = row.verse;
      verse.append(number, document.createTextNode(row.text));
      fragment.append(verse);
    });
    host.replaceChildren(fragment);
    status.textContent = `${reading.tag} · ${reading.name} ${reading.c} · KJV`;
  } catch (error) {
    status.textContent = error?.message || "The reading-plan chapter could not be loaded.";
  }
}
function restorePlanDashboard() {
  $("plan-chapter-reader").hidden = true;
  $("programme-dashboard").hidden = false;
  activePlanVerses = [];
  if (planAudioPlugin) planAudioPlugin.stop().catch(() => {});
}
async function playPlanReaderAudio(repeat) {
  const status = $("plan-reader-status");
  if (!planAudioPlugin) { status.textContent = "Background Bible audio is unavailable in this build."; return; }
  if (!activePlanVerses.length) { status.textContent = "Open a reading-plan chapter first."; return; }
  const reading = getDailyReading(planDay)[activePlanIndex];
  try {
    await planAudioPlugin.start({
      queue: activePlanVerses.map(row => ({ verse: row.verse, text: row.text, label: `${reading.name} ${reading.c}:${row.verse}` })),
      rate: 1.0, voice: "", language: "en-US", repeat: !!repeat,
      title: "Daily Word 365 · Reading Plan", context: "reading-plan", refillEnabled: false
    });
    planAudioPaused = false;
    $("plan-reader-pause").textContent = "Pause";
    status.textContent = repeat ? "Reading-plan audio started · Repeat mode" : "Reading-plan audio started";
  } catch (error) { status.textContent = "Could not start audio: " + (error?.message || "native service unavailable"); }
}
async function togglePlanReaderPause() {
  if (!planAudioPlugin) return;
  try {
    if (planAudioPaused) { await planAudioPlugin.resume(); planAudioPaused = false; $("plan-reader-pause").textContent = "Pause"; }
    else { await planAudioPlugin.pause(); planAudioPaused = true; $("plan-reader-pause").textContent = "Resume"; }
  } catch (error) { $("plan-reader-status").textContent = "Audio control failed: " + (error?.message || "unknown error"); }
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
    open.addEventListener("click", () => openPlanChapter(index));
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
    activeMemoryText = verse;
    window.dispatchEvent(new CustomEvent("dw365:memory-verse-updated", { detail: {
      book: target.book, chapter: target.chap, verse: target.verse, week: requestedWeek, text: verse
    }}));
    renderHomeSummary();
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


$("plan-reader-back").addEventListener("click", restorePlanDashboard);
$("plan-reader-prev").addEventListener("click", () => openPlanChapter(activePlanIndex - 1));
$("plan-reader-next").addEventListener("click", () => openPlanChapter(activePlanIndex + 1));
$("plan-reader-play-once").addEventListener("click", () => playPlanReaderAudio(false));
$("plan-reader-play-repeat").addEventListener("click", () => playPlanReaderAudio(true));
$("plan-reader-pause").addEventListener("click", togglePlanReaderPause);
$("plan-reader-stop").addEventListener("click", async () => {
  if (planAudioPlugin) { try { await planAudioPlugin.stop(); } catch {} }
  planAudioPaused = false;
  $("plan-reader-pause").textContent = "Pause";
  $("plan-reader-status").textContent = "Reading-plan audio stopped.";
});

renderPlan();
renderStudy();
renderMemory();
