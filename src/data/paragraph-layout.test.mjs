import test from "node:test";
import assert from "node:assert/strict";
import { resolveParagraphLayout, getBsbParagraphReferenceRows } from "./paragraph-layout.mjs";

test("source edition paragraph markers take precedence over reference markers", () => {
  const target=[{verse:1},{verse:2,paragraphStart:true},{verse:3}];
  const ref=[{verse:1},{verse:2},{verse:3,paragraphStart:true}];
  const result=resolveParagraphLayout(target,ref,{allowReferenceLayout:true,referenceEdition:"BSB"});
  assert.equal(result.source,"source-edition");
  assert.deepEqual(result.rows.map(v=>v.paragraphStart),[false,true,false]);
});

test("reference edition boundaries are mapped by verse only when target has none", () => {
  const target=[{verse:1,text:"a"},{verse:2,text:"b"},{verse:3,text:"c"},{verse:4,text:"d"}];
  const ref=[{verse:1},{verse:2},{verse:3,paragraphStart:true},{verse:4}];
  const result=resolveParagraphLayout(target,ref,{allowReferenceLayout:true,referenceEdition:"BSB"});
  assert.equal(result.source,"reference-edition");
  assert.equal(result.referenceEdition,"BSB");
  assert.deepEqual(result.rows.map(v=>v.paragraphStart),[false,false,true,false]);
  assert.equal(result.rows[2].paragraphSource,"reference-edition");
});

test("no source or reference markers keeps verses separate", () => {
  const result=resolveParagraphLayout([{verse:1},{verse:2},{verse:3}],[{verse:1},{verse:2},{verse:3}],{allowReferenceLayout:true});
  assert.equal(result.source,"verse-fallback");
  assert.deepEqual(result.rows.map(v=>v.paragraphStart),[false,false,false]);
});

test("reference map never creates a boundary for a missing target verse", () => {
  const target=[{verse:1},{verse:3},{verse:4}];
  const ref=[{verse:1},{verse:2,paragraphStart:true},{verse:3},{verse:4,paragraphStart:true}];
  const result=resolveParagraphLayout(target,ref,{allowReferenceLayout:true,referenceEdition:"BSB"});
  assert.deepEqual(result.rows.map(v=>v.paragraphStart),[false,false,true]);
});

test("verse one is never treated as an internal paragraph boundary", () => {
  const result=resolveParagraphLayout([{verse:1,paragraphStart:true},{verse:2}],[{verse:1,paragraphStart:true},{verse:2}],{allowReferenceLayout:true});
  assert.deepEqual(result.rows.map(v=>v.paragraphStart),[false,false]);
  assert.equal(result.source,"verse-fallback");
});

test("reference boundaries are rejected when book or chapter context differs", () => {
  const target=[{verse:1},{verse:2},{verse:3}];
  const reference=[{verse:1},{verse:2,paragraphStart:true},{verse:3}];
  const result=resolveParagraphLayout(target,reference,{
    allowReferenceLayout:true,
    targetContext:{book:"GEN",chapter:1},
    referenceContext:{book:"EXO",chapter:1}
  });
  assert.equal(result.contextMatches,false);
  assert.equal(result.source,"verse-fallback");
  assert.deepEqual(result.rows.map(v=>v.paragraphStart),[false,false,false]);
});

test("BSB map adapter returns boundaries for the requested canonical book and chapter", () => {
  const map={schemaVersion:1,referenceEdition:"BSB",books:{GEN:{"1":[4,8],"2":[3]},EXO:{"1":[6]}}};
  const rows=[{verse:1},{verse:2},{verse:4},{verse:8}];
  const result=getBsbParagraphReferenceRows(map,"GEN",1,rows);
  assert.deepEqual(result.map(row=>row.paragraphStart),[false,false,true,true]);
  assert.deepEqual(getBsbParagraphReferenceRows(map,"EXO",1,rows).map(row=>row.paragraphStart),[false,false,false,false]);
  assert.deepEqual(getBsbParagraphReferenceRows(map,"GEN",3,rows),[]);
});
