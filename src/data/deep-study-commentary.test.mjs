import test from "node:test";
import assert from "node:assert/strict";
import { parseCommentaryChapter, splitCommentaryForTts } from "../deep-study-commentary.js";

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
  assert.equal(sections[2].label, "Paragraph 2 (Starting at v. 7)");
  assert.equal(sections[1].startVerse, 2);
  assert.equal(sections[1].endVerse, 6);
  assert.equal(sections[2].startVerse, 7);
  assert.equal(sections[2].endVerse, 7);
  assert.equal(sections[1].text, "The first commentary paragraph.");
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
  assert.deepEqual(henry.slice(1).map(row => [row.startVerse, row.endVerse]), [[2, 6], [7, 7]]);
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
