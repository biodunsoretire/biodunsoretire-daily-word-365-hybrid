import test from "node:test";
import assert from "node:assert/strict";
import { clampPassage, makeChapterOptions, makeVerseOptions } from "../independent-bible-reader-core.mjs";

test("independent reader clamps a requested passage to the selected book",()=>{
  assert.deepEqual(clampPassage("GEN",99,0,31),{book:"GEN",chapter:50,verse:1});
  assert.deepEqual(clampPassage("JHN",3,99,16),{book:"JHN",chapter:3,verse:16});
});
test("independent reader builds cascading chapter and verse options",()=>{
  assert.equal(makeChapterOptions("PSA").length,150);
  assert.deepEqual(makeChapterOptions("PHM"),[1]);
  assert.equal(makeVerseOptions(3).join(","),"1,2,3");
  assert.deepEqual(makeVerseOptions(0),[]);
});
