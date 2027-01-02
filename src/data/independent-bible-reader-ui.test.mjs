import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const reader = await readFile(new URL("../independent-bible-reader.js", import.meta.url), "utf8");
const readerCss = await readFile(new URL("../independent-bible-reader.css", import.meta.url), "utf8");
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const translationService = await readFile(new URL("../translation-service.mjs", import.meta.url), "utf8");
const displaySettings = await readFile(new URL("../display-settings.js", import.meta.url), "utf8");
const memoryVerse = await readFile(new URL("../memory-verse.js", import.meta.url), "utf8");
const programmeUi = await readFile(new URL("../programme-ui.js", import.meta.url), "utf8");
const deepStudySource = await readFile(new URL("../deep-study-reader.js", import.meta.url), "utf8");
const themedSelects = await readFile(new URL("../themed-selects.js", import.meta.url), "utf8");
const widgetProvider = await readFile(new URL("../../native-tts/DailyWordWidgetProvider.java", import.meta.url), "utf8");
const widgetPlugin = await readFile(new URL("../../native-tts/DailyWordTtsPlugin.java", import.meta.url), "utf8");
const widgetLayout = await readFile(new URL("../../native-tts/res/layout/dw365_daily_widget.xml", import.meta.url), "utf8");

test("independent Reader lets users choose the number and identity of comparison editions", () => {
  assert.match(reader, /Number of translations/);
  assert.match(reader, /compareCount/);
  assert.match(reader, /rebuildCompareSelectors/);
  assert.match(reader, /new Set\(selected\)\.size!==selected\.length/);
  assert.match(reader, /for\(let offset=0;offset<selected\.length;offset\+=4\)/);
  assert.match(reader, /Translation \"\+\(index\+1\)/);
  assert.ok(reader.indexOf("verseActions.append(rangeGrid,actionButtons,compareSelectors,compareResults)")>reader.indexOf("const compareSelectors="));

});

test("copy range respects verse and paragraph reading layouts", () => {
  assert.match(reader, /state\.layout==="paragraph"/);
  assert.match(reader, /bible-text-paragraph/);
  assert.match(reader, /parts\.join\("\\n"\)/);
  assert.doesNotMatch(reader, /parts\.join\("\\\\n"\)/);
});

test("Bible search restores all established categories and highlights matches", () => {
  for (const category of ["Old Testament","New Testament","Pentateuch","Prophets","Writings","Gospel & Acts","Pauline Epistles","General Epistles","Revelation"]) {
    assert.ok(reader.includes(category), "Missing search category: " + category);
  }
  assert.match(reader, /appendMatch/);
  assert.match(reader, /getTranslationOptions, getReaderBookOptions, getChapterNumbers, getChapterVerses/);
  assert.match(reader, /searchDetails\.open=true;openPassage/);
  assert.match(reader, /Close search/);
  assert.match(reader, /searchClose\.addEventListener/);
  assert.match(readerCss, /independent-reader-search-results mark/);
  assert.match(readerCss, /independent-reader-search-controls select\{grid-column:1\/-1;width:100%/);
  assert.match(reader, /getChapterNumbers\(state\.translation,target\[3\],target\[2\]\)/);
  assert.match(reader, /revelation:new Set\(\["REV"\]\)/);
  assert.match(reader, /prophets:new Set\(\["ISA","JER","EZK"/);
});

test("fixed bottom navigation remains available across all app screens", () => {
  assert.match(html, /id="dw365-fixed-bottom-navigation"/);
  assert.match(html, /position:fixed;left:0;right:0;bottom:0/);
  assert.match(html, /data-screen-target="deep-study"/);
});

test("restricted Yoruba sources and HelloAO resolver are absent from the rebuilt Reader", () => {
  assert.doesNotMatch(translationService, /helloao\.org|HelloAO|resolveHelloAoYor|fetchHelloAoChapter/);
  assert.doesNotMatch(translationService, /translationId==="YOR"/);
});

test("NLT and MSG are restricted to one-chapter audio while AMP remains blocked", () => {
  assert.match(reader, /NLT and MSG audio is permitted one chapter at a time/);
  assert.match(translationService, /\["NLT","MSG"\].*allowed:true/);
  assert.match(translationService, /translationId==="AMP".*allowed:false/);
});


test("Bible search has progressive result loading with no fixed total result ceiling", () => {
  assert.match(reader, /const searchMore=el\("button"/);
  assert.match(reader, /Load more results/);
  assert.match(reader, /batchSize=150/);
  assert.match(reader, /scanSearchBatch/);
  assert.match(reader, /searchMore\.addEventListener\("click"/);
  assert.doesNotMatch(reader, /limit=150/);
});

test("independent Reader preserves fast cascading Book → Chapter → Verse dropdown opening", () => {
  assert.match(reader, /function openPicker\(select\)/);
  assert.match(reader, /function handleBookSelection\(\)/);
  assert.match(reader, /setTimeout\(\(\)=>openPicker\(chapter\),80\)/);
  assert.doesNotMatch(reader, /book\.addEventListener\("change",\(\)=>\{void openPassage/);
  assert.match(reader, /book\.addEventListener\("dw365:reselect",handleBookSelection\)/);
  assert.match(reader, /function handleChapterSelection\(\)/);
  assert.match(reader, /chapter\.addEventListener\("change",handleChapterSelection\)/);
  assert.match(reader, /chapter\.addEventListener\("dw365:reselect",handleChapterSelection\)/);
  assert.match(reader, /populateVerseOptions\(count\)/);
  assert.match(reader, /openPicker\(verse\)/);
});

test("manual verse navigation invalidates audio while audio-follow verse updates do not", () => {
  assert.match(reader, /function selectVerse\(number,fromAudio=false\)\{\s*if\(!fromAudio\)invalidateReaderAudio\(\);/);
  assert.match(reader, /selectVerse\(spokenVerse,true\)/);
  assert.doesNotMatch(reader, /pause\.addEventListener|stop\.addEventListener/);
  assert.match(reader, /if\(typeof service\?\.stop==="function"\)Promise\.resolve\(service\.stop\(\)\)/);
});

test("independent Reader follows native background audio and highlights the spoken verse", () => {
  assert.match(reader, /function followAudioPlayback\(detail\)/);
  assert.match(reader, /context!==\"reader-independent\"/);
  assert.match(reader, /ttsService\.addListener\(\"state\"/);
  assert.match(reader, /activeVerse\.classList\.add\(\"is-speaking\"\)/);
  assert.match(reader, /spokenChapter!==state\.chapter/);
  assert.match(readerCss, /\.independent-verse\.is-speaking/);
});

test("audio-follow highlighting has distinct high-contrast colours for every dark theme", () => {
  assert.match(readerCss, /\.independent-verse\.is-speaking\{[^}]*var\(--dw-reader-speaking-bg/);
  assert.match(readerCss, /\.independent-verse\.is-speaking\{[^}]*var\(--dw-reader-speaking-text/);
  assert.match(readerCss, /\.independent-verse\.is-speaking\{[^}]*var\(--dw-reader-speaking-border/);
  for (const theme of ["black","gray","sapphire","olive","rosewood"]) {
    assert.match(readerCss, new RegExp('html\\[data-dw-theme="' + theme + '"\\]\\{[^}]*--dw-reader-speaking-bg:[^}]*--dw-reader-speaking-text:[^}]*--dw-reader-speaking-border:'));
  }
});

test("continuous Bible audio replenishes the native queue until the end of the book", () => {
  assert.match(reader, /async function refillContinuousQueue\(\)/);
  assert.match(reader, /detail\.needMore&&activeAudioQueue/);
  assert.match(reader, /session\.service\.append\(\{queue:batch\}\)/);
  assert.match(reader, /session\.service\.refillFailed\(\)/);
  assert.match(reader, /const autoContinue = window\.DW365TtsControl\?\.getPreferences\?\.\(\)\.autoContinue !== false/);
  assert.match(reader, /refillEnabled:continueAcrossChapters/);
  assert.match(reader, /nextChapterIndex:state\.chapters\.indexOf\(lastQueuedChapter\)\+1/);
  assert.match(reader, /function invalidateReaderAudio\(\)/);
  assert.match(reader, /audioQueueSession\+\+/);
  assert.match(reader, /activeAudioQueue=null/);
});


const nativeTtsPlugin = await readFile(new URL("../../native-tts/DailyWordTtsPlugin.java", import.meta.url), "utf8");

test("app-wide text size scales interface typography consistently across sections", () => {
  assert.match(displaySettings, /root\.style\.fontSize\s*=\s*\(16\s*\*\s*appTextScale\)/);
  assert.match(displaySettings, /root\.style\.setProperty\("--dw-app-text-scale",\s*String\(appTextScale\)\)/);
  assert.match(displaySettings, /document\.body\.style\.setProperty\("--dw-app-text-scale",\s*String\(appTextScale\)\)/);
  assert.match(displaySettings, /localStorage\.setItem\("dw_appTextScale"/);
  assert.match(html, /id="dw-app-text-size"/);
});

test("independent Reader Scripture typography follows the shared Scripture size and font controls", () => {
  assert.doesNotMatch(reader, /Display settings|independent-reader-preferences/);
  assert.match(readerCss, /font-size:var\(--dw-scripture-size/);
  assert.match(readerCss, /\.independent-reader-verses\{[^}]*font-family:var\(--dw-scripture-font/);
  assert.match(readerCss, /\.independent-reader-verses\{[^}]*font-size:var\(--dw-scripture-size/);
});

test("saved and selected Reader highlights use readable high-contrast dark-theme colours", () => {
  assert.match(readerCss, /\.independent-verse\.is-highlighted\{[^}]*var\(--dw-reader-highlight-bg/);
  assert.match(readerCss, /\.independent-verse\.is-highlighted\{[^}]*var\(--dw-reader-highlight-text/);
  assert.match(readerCss, /\.independent-verse\.is-selected\{[^}]*var\(--dw-reader-selection-bg/);
  assert.match(readerCss, /\.independent-verse\.is-selected\{[^}]*var\(--dw-reader-selection-text/);
  assert.doesNotMatch(readerCss, /\\\\n/);
  for (const theme of ["black","gray","sapphire","olive","rosewood"]) {
    assert.match(readerCss, new RegExp('html\\[data-dw-theme="' + theme + '"\\]\\{[^}]*--dw-reader-highlight-bg:[^}]*--dw-reader-highlight-text:[^}]*--dw-reader-selection-bg:[^}]*--dw-reader-selection-text:', "s"));
  }
});

test("screen-awake preference uses browser Wake Lock with native Android fallback", () => {
  assert.match(displaySettings, /navigator\.wakeLock\?\.request/);
  assert.match(displaySettings, /Plugins\?\.DailyWordTts/);
  assert.match(displaySettings, /plugin\?\.setKeepScreenOn/);
  assert.match(displaySettings, /setNativeKeepScreenOn\(true\)/);
  assert.match(displaySettings, /setNativeKeepScreenOn\(false\)/);
  assert.match(displaySettings, /visibilitychange/);
  assert.match(displaySettings, /localStorage\.setItem\("dw_wakeLock"/);
});

test("native TTS Capacitor plugin controls the Android window keep-screen-on flag", () => {
  assert.match(nativeTtsPlugin, /@PluginMethod\s+public void setKeepScreenOn\(PluginCall call\)/);
  assert.match(nativeTtsPlugin, /WindowManager\.LayoutParams\.FLAG_KEEP_SCREEN_ON/);
  assert.match(nativeTtsPlugin, /window\.addFlags\(/);
  assert.match(nativeTtsPlugin, /window\.clearFlags\(/);
  assert.match(nativeTtsPlugin, /call\.resolve\(result\)/);
});

test("changing translation preserves the current book, chapter and verse", () => {
  assert.match(reader, /const target=\{book:state\.book,chapter:state\.chapter,verse:state\.verse\}/);
  assert.match(reader, /openPassage\(target\.book,target\.chapter,target\.verse\)/);
  assert.doesNotMatch(reader, /state\.chapter=1;state\.verse=1;\s*openPassage\(state\.book,1,1\)/);
});

test("long translation names cannot expand the independent Reader beyond the phone viewport", () => {
  assert.match(readerCss, /#independent-bible-reader\s*\{\s*overflow-x:clip/);
  assert.match(readerCss, /\.independent-reader-nav select\s*\{[^}]*max-width:100%/s);
  assert.match(readerCss, /\.independent-reader-nav select\s*\{[^}]*text-overflow:ellipsis/s);
  assert.match(readerCss, /\.independent-reader-nav label\s*\{[^}]*min-width:0/s);
});

test("Active Reader removes the legacy reader and decorative heading subtitle", () => {
  assert.doesNotMatch(html, /id="bible-reader"/);
  assert.doesNotMatch(html, /src="\.\/bible-reader\.js"|src="\.\/rebuilt-bible-reader-ui\.js"/);
  assert.doesNotMatch(reader, /original Reader preserved as fallback|NEW READER/);
  assert.match(reader, /heading\.append\(el\("h2",\{\},"Bible Reader"\)\)/);
});
test("Bible Reader keeps its three start actions in a visible row directly under navigation", () => {
   assert.match(reader, /sticky\.append\(nav,audio\)/);
   assert.match(reader, /"Read verse"/);
   assert.match(reader, /"Read chapter"/);
   assert.match(reader, /"Continue"/);
   assert.doesNotMatch(reader, /Audio controls|audioDetails|pause\.addEventListener|stop\.addEventListener/);
  assert.match(reader, /panel\.append\(heading,sticky,controls/);
  assert.match(readerCss, /\.independent-reader-sticky\{[\s\S]*?background:var\(--dw-reader-sticky-bg,#fff\)/);
  assert.match(readerCss, /\.independent-reader-controls\{[\s\S]*?grid-template-columns:minmax\(0,1\.45fr\) repeat\(2,minmax\(0,1fr\)\)/);
});
test("Compare results provide a close control", () => {
  assert.match(reader, /Close comparison/);
  assert.match(reader, /compareClose\.addEventListener\("click"/);
  assert.match(reader, /showCompareHeading/);
});

test("Active Reader supplies the shared offline Bible API required by Memory Verse and Deep Study", () => {
  assert.match(reader, /window\.DailyWordHybridReader=\{/);
  assert.match(reader, /async getChapterVerses\(bookName,chapterNo,translationId=state\.translation\)/);
  assert.match(reader, /async getVerseText\(bookName,chapterNo,verseNo,translationId=state\.translation\)/);
  assert.match(reader, /async openReference\(bookName,chapterNo,verseNo=1,translationId=null\)/);
});
test("Memory Verse is fixed to KJV Lite, retains comparison, and uses readable bold typography", () => {
  assert.match(programmeUi, /getVerseText\(target\.book, target\.chap, target\.verse, "KJVLITE"\)/);
  assert.match(programmeUi, /openReference\(target\.book, target\.chap, target\.verse, "KJVLITE"\)/);
  assert.match(programmeUi, /\(KJV Lite\)/);
  assert.match(memoryVerse, /async function compareTranslations\(\)/);
  assert.match(memoryVerse, /const rows=\[\{name:"KJV Lite",text:plainText\}\]/);
  assert.match(memoryVerse, /memory-compare-toggle/);
  assert.match(html, /memory-compare-toggle/);
  assert.match(html, /memory-compare-box/);
  assert.ok(html.includes('#memory-verse-text { font-family:system-ui, -apple-system, "Segoe UI", sans-serif!important; font-style:normal!important; font-weight:750!important;'));
  assert.doesNotMatch(memoryVerse, /\(KJV\)\\n\$\{plainText\}/);
});
test("Opening a Memory Verse updates the visible Book dropdown as well as the selected chapter and verse", () => {
  assert.ok(reader.includes("book.value=bookIdOf(row);\n    window.DW365Selects?.refresh(book);"));
  assert.match(reader, /panel\.scrollIntoView\(\{behavior:"auto",block:"start"\}\);[\s\S]*?verses\.querySelector\("#independent-verse-"\+state\.verse\)\?\.scrollIntoView\(\{behavior:"smooth",block:"center"\}\)/);
});
test("Chapter audio introduces every chapter before its first verse in both Bible readers", async () => {
  assert.match(reader, /mode!=="verse"&&Number\(verseRow\.verse\)===1\?"Now reading "\+bookNameOf\(row\)\+", Chapter "\+item\.chapter/);
  assert.match(reader, /Number\(row\.verse\)===1\?"Now reading "\+session\.bookName\+", Chapter "\+chapterNo/);
  const deepStudy = await readFile(new URL("../deep-study-reader.js", import.meta.url), "utf8");
  assert.match(deepStudy, /Number\(row\.verse\) === 1 \? "Now reading " \+ activeContext\.book \+ ", Chapter " \+ activeContext\.chapter/);
});

test("Deep Study no longer depends on the retired legacy Bible Reader element", async () => {
  const deepStudy = await readFile(new URL("../deep-study-reader.js", import.meta.url), "utf8");
  assert.doesNotMatch(deepStudy, /standardReader|bible-reader/);
  assert.match(deepStudy, /window\.DailyWordHybridReader/);
});
test("Bible Reader start controls fit in one compact row on narrow screens", () => {
   assert.match(readerCss, /independent-reader-audio\{display:grid;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(readerCss, /independent-reader-controls>label\{grid-column:1\/-1/);
  assert.match(readerCss, /white-space:normal!important;overflow-wrap:anywhere!important/);
  assert.match(readerCss, /independent-reader-nav label:not\(:first-child\) \.dw365-select-trigger\{font-size:\.82rem/);
});
test("global settings and wake controls float at opposite top corners without a background strip", () => {
  assert.match(html, /position:fixed!important;top:calc\(env\(safe-area-inset-top,0px\) \+ 5px\)!important;left:8px!important;right:8px!important/);
  assert.match(html, /justify-content:space-between!important/);
  assert.match(html, /background:transparent!important;border:0!important/);
  assert.match(html, /rgba\(255,255,255,\.4\)/);
});

test("all section sticky controls begin below the shared Settings/Wake Lock boundary", () => {
  assert.match(html, /--dw365-sticky-top:calc\(env\(safe-area-inset-top,0px\) \+ 51px\)/);
  assert.match(html, /\.dw365-global-controls::before\{[^}]*height:40px[^}]*background:rgba\(255,255,255,\.4\)/);
  assert.match(html, /\.dw365-global-controls \.dw365-settings-menu>summary\{height:40px!important/);
  assert.match(html, /\.dw365-global-controls \.dw365-wake-toggle\{box-sizing:border-box!important/);
  assert.match(html, /\.independent-reader-nav,#independent-bible-reader \.independent-reader-sticky,\.dw365-sticky-stack,#plan-sticky-stack,#deep-study-sticky-stack,#ministry-sticky-stack,[\s\S]*?top:var\(--dw365-sticky-top\)!important/);
  assert.match(html, /body\[data-dw-theme="black"\] \.dw365-global-controls::before[\s\S]*?background:rgba\(23,30,45,\.4\)/);
});

test("toolbar labels and instruction/guide copy share a readable standard size without changing Scripture sizing", () => {
  assert.match(html, /id="dw365-standard-ui-typography"/);
  assert.match(html, /--dw365-ui-copy-size:13px/);
  assert.match(html, /\.app-screen \.small,[\s\S]*?font-size:var\(--dw365-ui-copy-size\)!important/);
  assert.match(html, /\.reader-toolbar label,[\s\S]*?\.dw365-settings-popover label[\s\S]*?font-size:var\(--dw365-ui-copy-size\)!important/);
  assert.match(html, /\.dw365-sticky-nav \.dw365-select-trigger/);
  assert.match(html, /#bottom-navigation button>small\{font-size:13px!important\}/);
  assert.match(html, /#bible-verses,\.deep-study-verses,\.programme-memory-text,\.ministry-commentary-body \{ font-size:var\(--dw-scripture-size\)!important/);
  assert.match(readerCss, /font-size:var\(--dw-scripture-size/);
});


test("general app font is selectable, persisted, and independent of Scripture font", () => {
  assert.match(html, /id="dw-app-font-type"/);
  assert.match(html, /General app font/);
  assert.match(html, /--dw365-app-font:system-ui/);
  assert.match(displaySettings, /const appFonts = \{sans:/);
  assert.match(displaySettings, /get\("dw_appFontType","sans"\)/);
  assert.match(displaySettings, /localStorage\.setItem\("dw_appFontType",appFont\)/);
  assert.match(displaySettings, /root\.style\.setProperty\("--dw365-app-font", appFonts\[appFont\]\)/);
  assert.match(displaySettings, /root\.style\.setProperty\("--dw-scripture-font", fonts\[font\]\)/);
  assert.match(html, /--dw365-ui-copy-size:13px/);
});


test("Deep Study renders KJV Strong's markers inline at their source-word positions", () => {
  assert.match(deepStudySource, /function appendKJVStudyVerse\(parent, row, context, entities = \[\]\)/);
  assert.match(deepStudySource, /appendKJVStudyVerse\(textHost, kjvRow \|\| row, context, linkedRows\[rowIndex\] \|\| \[\]\)/);
  assert.match(deepStudySource, /link\.addEventListener\("click", event => \{ event\.stopPropagation\(\); openDeepStudyStrongEntry\(code\); \}\)/);
  assert.doesNotMatch(deepStudySource, /const strongCount = appendStrongReferenceLinks\(strongHost/);
});

test("Deep Study reference popups provide content-specific Listen controls", () => {
  assert.match(deepStudySource, /isHenry \? "Listen to this paragraph" : "Listen to this verse"/);
  assert.match(deepStudySource, /addPopupListenButton\("Listen to this entry", entryText, "Webster 1828/);
  assert.match(deepStudySource, /addPopupListenButton\("Listen to this entry", entryText, "ISBE/);
  assert.match(deepStudySource, /addPopupListenButton\("Listen to this entry", listenText, "Strong's/);
  assert.match(deepStudySource, /audioPlugin\.start\(window\.DW365TtsControl\?\.withPreferences\(audioOptions\) \|\| audioOptions\)/);
  assert.match(deepStudySource, /function addPopupListenButton\(label, text, itemLabel, title, reference = null\)/);
});

test("Deep Study Strong's references open the lexicon inside the Deep Study modal", () => {
  assert.match(deepStudySource, /async function openDeepStudyStrongEntry\(code\)/);
  assert.match(deepStudySource, /reader\?\.getStrongEntry\?\.\(code\)/);
  assert.match(deepStudySource, /openDeepStudyStrongEntry\(code\)/);
  assert.match(deepStudySource, /openDeepStudyStrongEntry\(code\)/);
});

test("enhanced selectors dispatch a reselect event when the user taps the already-selected option", () => {
  assert.match(themedSelects, /dw365:reselect/);
  assert.match(reader, /chapter\.addEventListener\("dw365:reselect",handleChapterSelection\)/);
  assert.match(reader, /verse\.addEventListener\("dw365:reselect",handleVerseSelection\)/);
  assert.match(deepStudySource, /navChapter\?\.addEventListener\("dw365:reselect", handleDeepChapterSelection\)/);
  assert.match(deepStudySource, /navVerse\?\.addEventListener\("dw365:reselect", handleDeepVerseSelection\)/);
});

test("Android home-screen widget uses readable memory verse typography and follows app theme with translucency", () => {
  assert.doesNotMatch(widgetLayout, /fontFamily="cursive"|textStyle="italic"/);
  assert.match(programmeUi, /theme: localStorage\.getItem\("dw_theme"\) \|\| "white"/);
  assert.match(widgetPlugin, /putString\("theme", call\.getData\(\)\.optString\("theme", "white"\)\)/);
  assert.match(widgetProvider, /Color\.argb\(208/);
  assert.match(widgetProvider, /views\.setInt\(R\.id\.dw365_widget_root, "setBackgroundColor", background\)/);
  assert.match(widgetProvider, /views\.setTextColor\(R\.id\.dw365_widget_memory_verse, primaryText\)/);
});


test("Section audio bars leave Pause and Stop exclusively to the floating audio control", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const plan = await readFile(new URL("../programme-ui.js", import.meta.url), "utf8");
  const deep = await readFile(new URL("../deep-study-reader.js", import.meta.url), "utf8");
  const ministry = await readFile(new URL("../ministry-tools.js", import.meta.url), "utf8");
  const memory = await readFile(new URL("../memory-verse.js", import.meta.url), "utf8");
  assert.doesNotMatch(html, /plan-reader-pause|plan-reader-stop|deep-study-pause-audio|deep-study-stop-audio|memory-audio-pause|memory-audio-stop|ministry-commentary-pause|ministry-commentary-stop/);
  assert.match(html, /ministry-commentary-read/);
  assert.doesNotMatch(plan, /plan-reader-pause|plan-reader-stop|togglePlanReaderPause/);
  assert.doesNotMatch(deep, /deep-study-pause-audio|deep-study-stop-audio|toggleDeepStudyAudioPause|stopDeepStudyAudio/);
  assert.doesNotMatch(ministry, /ministry-commentary-pause|ministry-commentary-stop|toggleCommentaryPause|stopCommentary/);
  assert.doesNotMatch(memory, /memory-audio-pause|memory-audio-stop|pauseAudio\(\)/);
});
