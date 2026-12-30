import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const root = new URL("../", import.meta.url);
const html = await readFile(new URL("index.html", root), "utf8");
const deepStudy = await readFile(new URL("deep-study-reader.js", root), "utf8");
const programme = await readFile(new URL("programme-ui.js", root), "utf8");
const ministry = await readFile(new URL("ministry-tools.js", root), "utf8");

test("Reading Plan navigators show chapter and verse numbers without prompt or Chapter prefixes", () => {
  assert.doesNotMatch(programme, /Choose chapter|Choose verse/);
  assert.doesNotMatch(programme, /textContent\s*=\s*["']Chapter\s*["']\s*\+/);
  assert.match(programme, /option\.textContent=String\(number\)/);
  assert.match(programme, /option\.textContent=String\(row\.verse\)/);
});

test("Reading Plan chapter swipes stay inside the assigned daily reading list", () => {
  assert.match(programme, /const dailyReadings=getDailyReading\(planDay\)/);
  assert.match(programme, /const currentIndex=dailyReadings\.findIndex/);
  assert.match(programme, /const nextIndex=currentIndex\+delta/);
  assert.match(programme, /if\(nextIndex<0\|\|nextIndex>=dailyReadings\.length\)return/);
  assert.match(programme, /openPlanReference\(next\.name,next\.c,1,nextIndex\)/);
  assert.doesNotMatch(programme, /let nextBook=BOOKS\[bookIndex\],nextChapter/);
});

test("Deep Study keeps Webster and ISBE links and loads KJV Strong's independently of the selected translation", () => {
  assert.match(deepStudy, /appendLinkedVerseText\(textHost, row\.text, linkedRows\[rowIndex\] \|\| \[\]\)/);
  assert.match(deepStudy, /reader\.getChapterVerses\(context\.book, context\.chapter, "KJV"\)/);
  assert.match(deepStudy, /appendKJVStudyVerse\(textHost, kjvRow \|\| row, context, linkedRows\[rowIndex\] \|\| \[\]\)/);
  assert.match(deepStudy, /openReferenceModal\("webster", word\.toLowerCase\(\)\)/);
  assert.match(deepStudy, /openReferenceModal\("isbe", entity\.key\)/);
  assert.doesNotMatch(deepStudy, /activeRenderedTranslation === "KJV" \? appendKJVStudyVerse/);
});

test("Ministry Study Tools opens Strong's entries in its own modal, not the Bible Reader dialog", () => {
  assert.match(html, /id="ministry-strong-modal"/);
  assert.match(html, /id="ministry-strong-title"/);
  assert.match(html, /id="ministry-strong-body"/);
  assert.match(ministry, /const strongModal=\$\("ministry-strong-modal"\)/);
  assert.match(ministry, /api\.getStrongEntry\(code\)/);
  assert.match(ministry, /strongModal\.hidden=false/);
  assert.doesNotMatch(ministry, /api\.openStrongEntry\(code\)/);
  assert.match(ministry, /strongClose\?\.addEventListener/);
});

test("Updated reader and Ministry scripts pass Node syntax validation", () => {
  for (const file of ["deep-study-reader.js", "independent-bible-reader.js", "ministry-tools.js", "programme-ui.js"]) {
    execFileSync(process.execPath, ["--check", new URL("../" + file, import.meta.url).pathname], { stdio: "pipe" });
  }
});

test("Reading Plan and Deep Study selected/audio verses use dark-theme-specific contrast", () => {
  assert.match(html, /id="dw365-study-dark-theme-highlights"/);
  for (const theme of ["black", "gray", "sapphire", "olive", "rosewood"]) {
    assert.match(html, new RegExp('body\\[data-dw-theme="' + theme + '"\\]'));
  }
  assert.match(html, /#deep-study-reader \.deep-study-verse\.is-anchor,#plan-chapter-reader \.deep-study-verse\.is-anchor/);
  assert.match(html, /#deep-study-reader \.deep-study-verse\.is-speaking,#plan-chapter-reader \.deep-study-verse\.is-speaking/);
});

test("Return to today's study occupies a single full-width row", () => {
  assert.match(html, /#deep-study-return-daily\{grid-column:1\/-1!important/);
  assert.match(html, /#deep-study-return-daily\[hidden\]\{display:none!important\}/);
});

test("Deep Study heading retains the daily study reference while navigators move elsewhere", () => {
  assert.match(deepStudy, /const dailyDisplayContext = dailyStudyContext \|\| context/);
  assert.match(deepStudy, /title\.textContent = `\$\{dailyDisplayContext\.book\} \$\{dailyDisplayContext\.chapter\}`/);
});

test("Deep Study always returns the viewport to its reader heading after opening", () => {
  assert.match(deepStudy, /panel\.scrollIntoView\(\{ behavior: "auto", block: "start" \}\)/);
  assert.match(deepStudy, /requestAnimationFrame\(\(\) => \{/);
  assert.match(deepStudy, /bounds\.bottom < 0 \|\| bounds\.top > window\.innerHeight/);
  assert.match(deepStudy, /panel\.scrollIntoView\(\{ behavior: "auto", block: "start" \}\)/);
  assert.doesNotMatch(deepStudy, /const initialTarget = context\.openAtSectionHeading/);
});


test("Scripture size and font controls override app typography in all scripture reader windows", async () => {
  const displaySettings = await readFile(new URL("display-settings.js", root), "utf8");
  assert.match(html, /#bible-reader #bible-verses/);
  assert.match(html, /\.independent-reader-verses/);
  assert.match(html, /#plan-reader-verses \.deep-study-verse/);
  assert.match(html, /#deep-study-reader-verses \.deep-study-verse/);
  assert.match(html, /#ministry-scripture-body p/);
  assert.match(html, /font-size:var\(--dw-scripture-size\)!important/);
  assert.match(html, /font-family:var\(--dw-scripture-font\)!important/);
  assert.match(displaySettings, /--dw-scripture-size/);
  assert.match(displaySettings, /--dw-scripture-font/);
  assert.match(displaySettings, /\.independent-reader-verses, #ministry-scripture-body/);
  assert.match(html, /#bible-verses,\.deep-study-verses,\.programme-memory-text,\.ministry-commentary-body\s*\{\s*font-size:var\(--dw-scripture-size\)!important/);
});
