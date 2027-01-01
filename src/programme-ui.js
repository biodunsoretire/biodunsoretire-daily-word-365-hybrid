import { BOOKS, DEEP_STUDY_365, getDailyReading, getWeeklyMemoryTarget, getReaderVerseCount } from "./data/programme-365.mjs";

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
let activePlanReference = null;
let activePlanTranslation = null;
let planReaderRequestToken = 0;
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
    memoryVerse: activeMemoryText,
    theme: localStorage.getItem("dw_theme") || "white"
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
  deepReader.open({ book, chapter, verse: 1, day, pillar: DEEP_STUDY_365[day - 1]?.pillar || "", openAtSectionHeading: true, setDailyStudyTarget: true }).catch(error => {
    status(error && error.message ? error.message : "The Deep Study passage could not be opened.");
  });
}


function openPlanSelect(select){
 if(!select||select.disabled)return;
 if(window.DW365Selects?.open(select))return;
 try{if(typeof select.showPicker==="function")select.showPicker();else select.focus();}
 catch{select.focus();}
}
function dailyPlanBooks(){
 const seen=new Set();
 return getDailyReading(planDay).filter(item=>{if(seen.has(item.name))return false;seen.add(item.name);return true;});
}
function populatePlanChapters(bookName){
 const chapter=$("plan-sticky-chapter"),verse=$("plan-sticky-verse");
 if(!chapter||!verse)return;
 const allowed=getDailyReading(planDay).filter(item=>item.name===bookName).map(item=>Number(item.c));
 chapter.replaceChildren();
 [...new Set(allowed)].forEach(number=>{const option=document.createElement("option");option.value=String(number);option.textContent=String(number);chapter.append(option);});
 chapter.disabled=allowed.length===0;chapter.value="";
 window.DW365Selects?.refresh(chapter);window.DW365Selects?.refresh(verse);
 verse.replaceChildren();
 verse.disabled=true;
}
function syncPlanSticky(){
 const book=$("plan-sticky-book"),chapter=$("plan-sticky-chapter"),verse=$("plan-sticky-verse");
 if(!book||!chapter||!verse)return;
 const allowedBooks=dailyPlanBooks();
 const currentBook=allowedBooks.some(item=>item.name===activePlanReference?.name)?activePlanReference.name:(allowedBooks[0]?.name||"");
 book.replaceChildren();
 allowedBooks.forEach(item=>{const option=document.createElement("option");option.value=item.name;option.textContent=item.name;book.append(option);});
 book.value=currentBook;
 window.DW365Selects?.refresh(book);
 populatePlanChapters(currentBook);
 const currentChapter=Number(activePlanReference?.c)||0;
 if(currentChapter&&[...chapter.options].some(option=>Number(option.value)===currentChapter))chapter.value=String(currentChapter);
 if(activePlanVerses.length){
  activePlanVerses.forEach(row=>{const option=document.createElement("option");option.value=String(row.verse);option.textContent=String(row.verse);verse.append(option);});
  verse.disabled=false;
 }
}
function selectPlanVerse(number){
 const verse=Number(number),row=$("plan-reader-verse-"+verse);
 $("plan-sticky-verse").value=String(verse);
 $("plan-reader-verses").querySelectorAll(".deep-study-verse.is-anchor").forEach(node=>node.classList.remove("is-anchor"));
 if(row){row.classList.add("is-anchor");row.scrollIntoView({behavior:"smooth",block:"center"});}
}
async function openPlanChapter(index) {
 const readings=getDailyReading(planDay);
 if(index<0||index>=readings.length)return;
 const reading=readings[index];
 return openPlanReference(reading.name,reading.c,0,index);
}
async function openPlanReference(bookName,chapterNumber,verseNumber=0,sourceIndex=-1){

 const bookRow=BOOKS.find(row=>row[1]===bookName);
 if(!bookRow)return;
 const chapter=Math.max(1,Math.min(bookRow[2],Number(chapterNumber)||1));
 const token=++planReaderRequestToken;
 activePlanIndex=Number.isInteger(sourceIndex)?sourceIndex:-1;
 activePlanReference={name:bookRow[1],c:chapter};
 activePlanVerses=[];
 const dashboard=$("programme-dashboard"),readerPanel=$("plan-chapter-reader"),host=$("plan-reader-verses"),title=$("plan-reader-title"),status=$("plan-reader-status");
 if(!dashboard||!readerPanel||!host||!title||!status)return;
 dashboard.hidden=true;readerPanel.hidden=false;
 title.textContent=bookRow[1]+" "+chapter;
 host.replaceChildren();
 status.textContent="Loading the offline chapter…";
 $("plan-reader-prev").disabled=activePlanIndex<1;
 $("plan-reader-next").disabled=activePlanIndex<0||activePlanIndex>=getDailyReading(planDay).length-1;
 syncPlanSticky();
 const verseSelect=$("plan-sticky-verse");
 verseSelect.replaceChildren();
 const provisionalCount=getReaderVerseCount(bookRow[3],chapter);
 for(let number=1;number<=provisionalCount;number++){const option=document.createElement("option");option.value=String(number);option.textContent=String(number);verseSelect.append(option);}
 verseSelect.disabled=provisionalCount<1;
 window.DW365Selects?.refresh(verseSelect);
 if(planAudioPlugin){try{await planAudioPlugin.stop();}catch{}}
 try{
  const reader=window.DailyWordHybridReader;
  activePlanTranslation=reader.getSelectedTranslation?.()||"KJV";
  const verses=await reader.getChapterVerses(bookRow[1],chapter);
  if(token!==planReaderRequestToken)return;
  activePlanVerses=verses.filter(row=>row.verse);
  const fragment=document.createDocumentFragment();
  verseSelect.replaceChildren();
  activePlanVerses.forEach(row=>{
   const verse=document.createElement("p");verse.className="deep-study-verse";verse.id="plan-reader-verse-"+row.verse;
   const number=document.createElement("sup");number.className="deep-study-verse-number";number.textContent=String(row.verse);
   verse.append(number,document.createTextNode(row.text));
   (row.footnotes||[]).forEach(note=>{const footnote=document.createElement("div");footnote.className="bible-footnote";const label=document.createElement("strong");label.textContent="† Footnote";footnote.append(label,document.createElement("br"),document.createTextNode(String(note)));verse.append(footnote);});
   fragment.append(verse);
   const option=document.createElement("option");option.value=String(row.verse);option.textContent=String(row.verse);verseSelect.append(option);
  });
  host.replaceChildren(fragment);
  const target=Number(verseNumber);
  if(target>0&&activePlanVerses.some(row=>Number(row.verse)===target))selectPlanVerse(target);
  else $("plan-sticky-verse").value="";
  verseSelect.disabled=!activePlanVerses.length;
  window.DW365Selects?.refresh(verseSelect);
  status.textContent=bookRow[1]+" "+chapter+" · "+(reader.getSelectedTranslationName?.()||activePlanTranslation);
 }catch(error){
  if(token!==planReaderRequestToken)return;
  status.textContent=error?.message||"The reading-plan chapter could not be loaded.";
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
  const policy=window.DailyWordHybridReader?.getTranslationAudioPolicy?.();
  if(policy&&!policy.allowed){status.textContent=policy.reason;return;}
  const reading = activePlanReference;
  try {
    const audioOptions = {
      queue: activePlanVerses.map(row => ({ verse: row.verse, text: row.text, label: `${reading.name} ${reading.c}:${row.verse}` })),
      rate: 1.0, voice: "", language: "en-US", repeat: !!repeat,
      title: "Daily Word 365 · Reading Plan", context: "reading-plan", refillEnabled: false
    };
    await planAudioPlugin.start(window.DW365TtsControl?.withPreferences(audioOptions) || audioOptions);

    status.textContent = repeat ? "Reading-plan audio started · Repeat mode" : "Reading-plan audio started";
  } catch (error) { status.textContent = "Could not start audio: " + (error?.message || "native service unavailable"); }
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
  $("memory-reference").textContent = `${target.book} ${target.chap}:${target.verse} (KJV Lite)`;
  $("memory-verse-text").textContent = "Loading the weekly memory verse…";
  $("memory-open").onclick = () => {
    window.DailyWordHybridNavigation?.show("bible");
    const activeReader = window.DailyWordHybridReader;
    if (!activeReader?.openReference) { status("The Bible Reader is still preparing. Please try again in a moment."); return; }
    activeReader.openReference(target.book, target.chap, target.verse, "KJVLITE").catch(error => status(error?.message || "The memory verse could not be opened in Bible Reader."));
  };
  try {
    let reader = window.DailyWordHybridReader;
    for (let attempt = 0; (!reader || typeof reader.getVerseText !== "function") && attempt < 30; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
      reader = window.DailyWordHybridReader;
    }
    if (!reader || typeof reader.getVerseText !== "function") throw new Error("The offline Bible Reader is not ready yet.");
    const verse = await reader.getVerseText(target.book, target.chap, target.verse, "KJVLITE");
    if (token !== memoryRequestToken || requestedWeek !== memoryWeek) return;
    $("memory-verse-text").textContent = verse;
    activeMemoryText = verse;
    window.dispatchEvent(new CustomEvent("dw365:memory-verse-updated", { detail: {
      book: target.book, chapter: target.chap, verse: target.verse, week: requestedWeek, translation: "KJVLITE", text: verse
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
window.addEventListener("dw365:translation-changed",()=>{
 if(activePlanReference&&!$("plan-chapter-reader").hidden&&activePlanTranslation!==window.DailyWordHybridReader?.getSelectedTranslation?.())
  void openPlanReference(activePlanReference.name,activePlanReference.c,Number($("plan-sticky-verse")?.value)||0,activePlanIndex);
});
window.addEventListener("dw365:screen-shown",event=>{
 if(event.detail?.screen==="plan"&&activePlanReference&&!$("plan-chapter-reader").hidden&&activePlanTranslation!==window.DailyWordHybridReader?.getSelectedTranslation?.())
  void openPlanReference(activePlanReference.name,activePlanReference.c,Number($("plan-sticky-verse")?.value)||0,activePlanIndex);
});
$("plan-reader-prev").addEventListener("click", () => openPlanChapter(activePlanIndex - 1));
$("plan-reader-next").addEventListener("click", () => openPlanChapter(activePlanIndex + 1));
$("plan-reader-verses").addEventListener("dw365:chapter-swipe",event=>{
 const delta=Math.sign(Number(event.detail?.delta)||0);
 if(!delta||!activePlanReference)return;
 const dailyReadings=getDailyReading(planDay);
 const currentIndex=dailyReadings.findIndex(item=>item.name===activePlanReference.name&&Number(item.c)===Number(activePlanReference.c));
 if(currentIndex<0)return;
 const nextIndex=currentIndex+delta;
 if(nextIndex<0||nextIndex>=dailyReadings.length)return;
 const next=dailyReadings[nextIndex];
 void openPlanReference(next.name,next.c,1,nextIndex);
});
$("plan-reader-play-once").addEventListener("click", () => playPlanReaderAudio(false));
$("plan-reader-play-repeat").addEventListener("click", () => playPlanReaderAudio(true));

function cascadePlanBookSelection(){
 const book=$("plan-sticky-book").value;
 const previousChapter=activePlanReference?.name===book?Number(activePlanReference.c):0;
 activePlanReference=null;activePlanVerses=[];
 populatePlanChapters(book);
 const chapter=$("plan-sticky-chapter");
 if(previousChapter&&[...chapter.options].some(option=>Number(option.value)===previousChapter))chapter.value=String(previousChapter);
 window.DW365Selects?.refresh(chapter);
 setTimeout(()=>openPlanSelect(chapter),80);
}
$("plan-sticky-book").addEventListener("change",cascadePlanBookSelection);
$("plan-sticky-book").addEventListener("dw365:reselect",cascadePlanBookSelection);
function handlePlanChapterSelection(){
 const chapter=Number($("plan-sticky-chapter").value),book=$("plan-sticky-book").value;
 if(!chapter||!book)return;
 const bookRow=BOOKS.find(row=>row[1]===book);
 if(!bookRow)return;
 const sourceIndex=getDailyReading(planDay).findIndex(item=>item.name===book&&Number(item.c)===chapter);
 ++planReaderRequestToken;
 activePlanIndex=sourceIndex;
 activePlanReference={name:book,c:chapter};
 activePlanVerses=[];
 $("programme-dashboard").hidden=true;
 $("plan-chapter-reader").hidden=false;
 $("plan-reader-title").textContent=book+" "+chapter;
 $("plan-reader-verses").replaceChildren();
 $("plan-reader-status").textContent="Choose a verse to open the passage.";
 $("plan-reader-prev").disabled=sourceIndex<1;
 $("plan-reader-next").disabled=sourceIndex<0||sourceIndex>=getDailyReading(planDay).length-1;
 const verseSelect=$("plan-sticky-verse");
 verseSelect.replaceChildren();
 const count=getReaderVerseCount(bookRow[3],chapter);
 for(let n=1;n<=count;n++){const option=document.createElement("option");option.value=String(n);option.textContent=String(n);verseSelect.append(option);}
 verseSelect.disabled=count<1;
 window.DW365Selects?.refresh(verseSelect);
 openPlanSelect(verseSelect);
}
$("plan-sticky-chapter").addEventListener("change",handlePlanChapterSelection);
$("plan-sticky-chapter").addEventListener("dw365:reselect",handlePlanChapterSelection);
function handlePlanVerseSelection(){
 const value=Number($("plan-sticky-verse").value);
 const reference=activePlanReference,sourceIndex=activePlanIndex;
 window.DW365Selects?.close($("plan-sticky-verse"));
 if(value&&reference)void openPlanReference(reference.name,reference.c,value,sourceIndex);
}
$("plan-sticky-verse").addEventListener("change",handlePlanVerseSelection);
$("plan-sticky-verse").addEventListener("dw365:reselect",handlePlanVerseSelection);
if(planAudioPlugin?.addListener)planAudioPlugin.addListener("state",state=>{
 if(state?.context!=="reading-plan")return;
 if(state.label&&activePlanReference){
  const match=String(state.label).match(/^(.+?)\s+(\d+):(\d+)/);
  if(match){
   const sameBook=match[1].trim().toLocaleLowerCase()===activePlanReference.name.toLocaleLowerCase();
   const verse=Number(match[3]);
   if(sameBook&&Number(match[2])===Number(activePlanReference.c)){
    const row=$("plan-reader-verse-"+verse);
    $("plan-reader-verses").querySelectorAll(".deep-study-verse.is-speaking,.deep-study-verse.is-anchor").forEach(node=>node.classList.remove("is-speaking","is-anchor"));
    if(row){row.classList.add("is-speaking","is-anchor");$("plan-sticky-verse").value=String(verse);row.scrollIntoView({behavior:"smooth",block:"center"});}
   }
  }
 }

});

syncPlanSticky();

renderPlan();
renderStudy();
renderMemory();
