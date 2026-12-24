import test from "node:test";
import assert from "node:assert/strict";
import { groupBibleVerses, inspectParagraphCoverage } from "./bible-reader-renderer.mjs";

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

test("missing paragraph markers fall back to separate verse blocks", () => {
  const blocks = groupBibleVerses([{verse:1},{verse:2},{verse:3}], "paragraph");
  assert.deepEqual(blocks.map(block=>block.verses.map(v=>v.verse)), [[1],[2],[3]]);
  assert.equal(inspectParagraphCoverage([{verse:1},{verse:2}]).hasMarkers, false);
});

test("paragraph mode groups only where source markers establish boundaries", () => {
  const rows=[{verse:1},{verse:2},{verse:3,paragraphStart:true},{verse:4}];
  assert.deepEqual(groupBibleVerses(rows,"paragraph").map(block=>block.verses.map(v=>v.verse)), [[1,2],[3,4]]);
  assert.deepEqual(groupBibleVerses(rows,"verse").map(block=>block.verses.map(v=>v.verse)), [[1],[2],[3],[4]]);
});

test("a verse-one marker alone is not mistaken for paragraph structure", () => {
  const rows=[{verse:1,paragraphStart:true},{verse:2},{verse:3},{verse:4}];
  const blocks=groupBibleVerses(rows,"paragraph");
  assert.deepEqual(blocks.map(block=>block.verses.map(v=>v.verse)), [[1],[2],[3],[4]]);
  assert.equal(inspectParagraphCoverage(rows).midChapterStarts,0);
});

test("paragraph renderer can use explicitly supplied BSB reference boundaries", () => {
  const target=[{verse:1},{verse:2},{verse:3},{verse:4}];
  const reference=[{verse:1},{verse:2},{verse:3,paragraphStart:true},{verse:4}];
  const blocks=groupBibleVerses(target,"paragraph",{referenceRows:reference,referenceEdition:"BSB"});
  assert.deepEqual(blocks.map(block=>block.verses.map(v=>v.verse)),[[1,2],[3,4]]);
});

test("paragraph renderer reads canonical book/chapter boundaries from generated BSB map", () => {
  const target=[{verse:1},{verse:2},{verse:3},{verse:4},{verse:5}];
  const referenceMap={schemaVersion:1,referenceEdition:"BSB",books:{GEN:{"1":[3,5]}}};
  const blocks=groupBibleVerses(target,"paragraph",{referenceMap,targetContext:{book:"GEN",chapter:1}});
  assert.deepEqual(blocks.map(block=>block.verses.map(v=>v.verse)),[[1,2],[3,4],[5]]);
  const wrongChapter=groupBibleVerses(target,"paragraph",{referenceMap,targetContext:{book:"GEN",chapter:2}});
  assert.deepEqual(wrongChapter.map(block=>block.verses.map(v=>v.verse)),[[1],[2],[3],[4],[5]]);
});
