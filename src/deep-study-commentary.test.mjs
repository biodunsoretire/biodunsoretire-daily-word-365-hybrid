import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseBundledCommentaryPack } from "./deep-study-commentary.js";

test("bundled commentary parser extracts a chapter from a pinned pack", () => {
  const pack = {
    "3": {
      chapter: {
        introduction: "Chapter overview",
        content: [
          { type: "verse", number: 1, content: [{ text: "First paragraph." }] },
          { type: "verse", number: 4, content: [{ text: "Second paragraph." }] }
        ]
      }
    }
  };
  const sections = parseBundledCommentaryPack(pack, "matthew-henry", "GEN", 3);
  assert.equal(sections[0].text, "Chapter overview");
  assert.equal(sections[1].text, "First paragraph.");
  assert.equal(sections[1].startVerse, 1);
  assert.equal(sections[1].endVerse, 3);
  assert.equal(sections[2].startVerse, 4);
});

test("bundled John Gill chapter sections retain verse references", () => {
  const pack = { "2": { chapter: { content: [
    { type: "verse", number: 5, content: "Gill's exposition." }
  ] } } };
  const sections = parseBundledCommentaryPack(pack, "john-gill", "JHN", 2);
  assert.equal(sections[0].label, "Verse 5 (JHN 2:5)");
  assert.equal(sections[0].text, "Gill's exposition.");
});

test("missing chapter in a bundled pack fails closed", () => {
  assert.throws(
    () => parseBundledCommentaryPack({}, "matthew-henry", "RUT", 2),
    /bundled matthew-henry commentary is incomplete/
  );
});

test("runtime uses v3 cache keys and bundled assets, never the live chapter API", async () => {
  const source = await readFile(new URL("./deep-study-commentary.js", import.meta.url), "utf8");
  assert.match(source, /COMMENTARY_PACK_VERSION = "v3"/);
  assert.match(source, /PACK_ROOT = "\/offline-library\/commentaries"/);
  assert.match(source, /cacheKey = "commentary-" \+ COMMENTARY_PACK_VERSION/);
  assert.match(source, /DecompressionStream\("gzip"\)/);
  assert.doesNotMatch(source, /https:\/\/bible\.helloao\.org\/api\/c/);
});
