import test from "node:test";
import assert from "node:assert/strict";
import { groupBibleVerses } from "./bible-reader-renderer.mjs";

test("paragraph grouping respects headings and paragraph starts", () => {
  const blocks = groupBibleVerses([
    { verse:1, text:"One" },
    { verse:2, text:"Two" },
    { verse:3, text:"Three", paragraphStart:true },
    { verse:4, text:"Four", sectionHeading:"A new section" },
    { verse:5, text:"Five" }
  ]);
  assert.deepEqual(blocks.map(block => block.type), ["paragraph","paragraph","heading","paragraph"]);
  assert.deepEqual(blocks[0].verses.map(v => v.verse), [1,2]);
  assert.deepEqual(blocks[1].verses.map(v => v.verse), [3]);
  assert.deepEqual(blocks[3].verses.map(v => v.verse), [4,5]);
});

test("verse records remain individually addressable", () => {
  const rows = [{verse:1,id:"v1"},{verse:2,id:"v2"},{verse:3,id:"v3",paragraphStart:true}];
  const blocks = groupBibleVerses(rows);
  assert.deepEqual(blocks.flatMap(block => block.verses || []).map(v => v.id), ["v1","v2","v3"]);
});

test("empty and malformed rows are safely ignored", () => {
  assert.deepEqual(groupBibleVerses([null,{}, {verse:1,text:"ok"}]).map(b=>b.verses.length), [1]);
});
