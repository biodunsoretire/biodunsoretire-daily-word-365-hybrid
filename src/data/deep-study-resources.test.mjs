import test from "node:test";
import assert from "node:assert/strict";
import { parseWebsterCsv, websterPartFor, getISBEArticles, getISBEIndex } from "../deep-study-resources.js";

test("Webster 1828 segments cover their sorted boundary headwords", () => {
  assert.equal(websterPartFor("a"), 0);
  assert.equal(websterPartFor("bark-bared"), 0);
  assert.equal(websterPartFor("bark-bound"), 1);
  assert.equal(websterPartFor("circumstantially"), 2);
  assert.equal(websterPartFor("workmanlike"), 13);
  assert.equal(websterPartFor("zymome"), 13);
  assert.equal(websterPartFor(""), -1);
  assert.equal(websterPartFor("zzzzzzzz"), -1);
});

test("Webster CSV parser preserves HTML and unescapes quoted fields", () => {
  const csv = [
    '"grace","<p><b>Grace</b>, favour.</p>"',
    `"god's-word","<p>God said ""Let there be light.""</p>"`
  ].join("\n");
  const entries = parseWebsterCsv(csv);
  assert.equal(entries.grace, "<p><b>Grace</b>, favour.</p>");
  assert.equal(entries["god's-word"], '<p>God said "Let there be light."</p>');
  assert.equal(Object.keys(entries).length, 2);
});

test("unverified ISBE content and headword indexing remain blocked", async () => {
  await assert.rejects(getISBEArticles(), /ISBE article text is disabled.*redistribution rights/i);
  await assert.rejects(getISBEIndex(), /ISBE word highlighting is disabled.*redistribution rights/i);
});
