import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const reader = await readFile(new URL("../independent-bible-reader.js", import.meta.url), "utf8");
const readerCss = await readFile(new URL("../independent-bible-reader.css", import.meta.url), "utf8");
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const translationService = await readFile(new URL("../translation-service.mjs", import.meta.url), "utf8");

test("independent Reader compares two user-selected editions", () => {
  assert.match(reader, /compareEditionA/);
  assert.match(reader, /compareEditionB/);
  assert.match(reader, /First edition/);
  assert.match(reader, /Second edition/);
});

test("copy range uses real line breaks rather than literal backslash-n", () => {
  assert.match(reader, /parts\.join\("\\n"\)/);
  assert.doesNotMatch(reader, /parts\.join\("\\\\n"\)/);
});

test("Bible search restores all established categories and highlights matches", () => {
  for (const category of ["Old Testament","New Testament","Pentateuch","Prophets","Writings","Gospel & Acts","Pauline Epistles","General Epistles"]) {
    assert.ok(reader.includes(category), "Missing search category: " + category);
  }
  assert.match(reader, /appendMatch/);
  assert.match(reader, /searchDetails\.open=true;openPassage/);
  assert.match(reader, /Close search/);
  assert.match(reader, /searchClose\.addEventListener/);
  assert.match(readerCss, /independent-reader-search-results mark/);
});

test("fixed bottom navigation remains available across all app screens", () => {
  assert.match(html, /id="dw365-fixed-bottom-navigation"/);
  assert.match(html, /position:fixed;left:0;right:0;bottom:0/);
  assert.match(html, /data-screen-target="deep-study"/);
});

test("Bíbélì Mímọ́ uses the HelloAO source resolver and caches chapter data", () => {
  assert.match(translationService, /resolveHelloAoYor/);
  assert.match(translationService, /fetchHelloAoChapter/);
  assert.match(translationService, /available_translations\.json/);
  assert.match(translationService, /license\.derivatives==="allowed"/);
});

test("NLT and MSG are restricted to one-chapter audio while AMP remains blocked", () => {
  assert.match(reader, /NLT and MSG audio is permitted one chapter at a time/);
  assert.match(translationService, /\["NLT","MSG"\].*allowed:true/);
  assert.match(translationService, /translationId==="AMP".*allowed:false/);
});
