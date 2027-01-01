import test from "node:test";
import assert from "node:assert/strict";
import { parseCommentaryChapter, splitCommentaryForTts, loadOnlineCommentaryChapter } from "../deep-study-commentary.js";

const sample = {
  chapter: {
    introduction: "A short chapter introduction.",
    content: [
      { type:"verse", number:2, content:[{text:"The first commentary paragraph."}] },
      { type:"verse", number:7, content:[{text:"The next paragraph."}] }
    ]
  }
};

test("Matthew Henry entries map the whole paragraph range", () => {
  const sections = parseCommentaryChapter(sample, "matthew-henry", "GEN", 1);
  assert.equal(sections[0].id, "INTRO");
  assert.equal(sections[1].label, "Paragraph 1 (Starting at v. 2; through v. 6)");
  assert.equal(sections[2].label, "Paragraph 2 (Starting at v. 7; through v. 31)");
  assert.equal(sections[1].startVerse, 2);
  assert.equal(sections[1].endVerse, 6);
  assert.equal(sections[2].startVerse, 7);
  assert.equal(sections[2].endVerse, 31);
  assert.equal(sections[1].text, "The first commentary paragraph.");
});

test("Matthew Henry Ruth 2 final section covers verses 17-23", () => {
  const ruth = {
    chapter: {
      content: [
        { type:"verse", number:1, content:[{text:"The first section."}] },
        { type:"verse", number:4, content:[{text:"The second section."}] },
        { type:"verse", number:17, content:[{text:"Ruth finishes her day's work and reports to Naomi."}] }
      ]
    }
  };
  const sections = parseCommentaryChapter(ruth, "matthew-henry", "RUT", 2);
  const finalSection = sections.at(-1);
  assert.equal(finalSection.startVerse, 17);
  assert.equal(finalSection.endVerse, 23);
  assert.equal(finalSection.label, "Paragraph 3 (Starting at v. 17; through v. 23)");
  assert.match(finalSection.text, /reports to Naomi/);
});

test("John Gill entries remain anchored to their own verses", () => {
  const sections = parseCommentaryChapter(sample, "john-gill", "GEN", 1);
  assert.equal(sections[1].startVerse, 2);
  assert.equal(sections[1].endVerse, 2);
  assert.equal(sections[2].startVerse, 7);
  assert.equal(sections[2].endVerse, 7);
});

test("commentary parser safely handles a missing chapter payload", () => {
  assert.deepEqual(parseCommentaryChapter({}, "john-gill", "GEN", 1), []);
});


test("Matthew Henry paragraph ranges and John Gill verse anchors remain distinct", () => {
  const henry = parseCommentaryChapter(sample, "matthew-henry", "GEN", 1);
  const gill = parseCommentaryChapter(sample, "john-gill", "GEN", 1);
  assert.deepEqual(henry.slice(1).map(row => [row.startVerse, row.endVerse]), [[2, 6], [7, 31]]);
  assert.deepEqual(gill.slice(1).map(row => [row.startVerse, row.endVerse]), [[2, 2], [7, 7]]);
});

test("Matthew Henry TTS chunks stay below the engine input limit without losing words", () => {
  const paragraph = ("The Lord is faithful in every generation, and His mercy endures forever. ").repeat(35).trim();
  const chunks = splitCommentaryForTts(paragraph, 120);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every(chunk => chunk.length <= 120));
  assert.equal(chunks.join(" "), paragraph.replace(/\\s+/gu, " ").trim());
});

test("Matthew Henry TTS chunker handles empty text and invalid limits", () => {
  assert.deepEqual(splitCommentaryForTts("   "), []);
  assert.throws(() => splitCommentaryForTts("A short sentence.", 20), RangeError);
});


test("online commentary fallback loads the documented chapter endpoint", async () => {
  const originalFetch = globalThis.fetch;
  let requested = "";
  globalThis.fetch = async url => {
    requested = String(url);
    return { ok:true, status:200, json:async()=>({ chapter:{ content:[{ type:"verse", number:1, content:[{ text:"Verified online commentary." }] }] } }) };
  };
  try {
    const payload = await loadOnlineCommentaryChapter("john-gill","GEN",1);
assert.equal(requested,"https://bible.helloao.org/api/c/john-gill/GEN/1.json");
    assert.equal(payload.chapter.content[0].number,1);
  } finally { globalThis.fetch = originalFetch; }
});

test("online commentary fallback treats a missing chapter as unavailable", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok:false, status:404 });
  try { assert.equal(await loadOnlineCommentaryChapter("john-gill","GEN",999),null); }
  finally { globalThis.fetch = originalFetch; }
});

test("Matthew Henry Song of Solomon is available through the documented fallback", async () => {
  const originalFetch = globalThis.fetch;
  let requested = "";
  globalThis.fetch = async url => {
    requested = String(url);
    return { ok:true, status:200, json:async()=>({ chapter:{ content:[{ type:"verse", number:1, content:[{ text:"Song of Solomon commentary." }] }] } }) };
  };
  try {
    const payload = await loadOnlineCommentaryChapter("matthew-henry","SNG",1);
    assert.equal(requested,"https://bible.helloao.org/api/c/matthew-henry/SNG/1.json");
    assert.equal(payload.chapter.content[0].content[0].text,"Song of Solomon commentary.");
  } finally { globalThis.fetch = originalFetch; }
});
