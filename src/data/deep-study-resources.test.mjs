import test from "node:test";
import assert from "node:assert/strict";
import { parseWebsterCsv, websterPartFor, RESOURCE_SOURCE_LOCK } from "../deep-study-resources.js";
import { readFile } from "node:fs/promises";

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

test("runtime Webster and ISBE URLs are pinned to the previously verified immutable source snapshots", async () => {
  assert.equal(
    RESOURCE_SOURCE_LOCK.websterBase,
    "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/7d4d908571d6ca532dc3936dbf6ce9994ee11f31"
  );
  assert.equal(
    RESOURCE_SOURCE_LOCK.isbeArticles,
    "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/d3defc46503a1f9100df1a6e0b892e4cd9cb2e86/isbe.json.gz"
  );
  assert.equal(
    RESOURCE_SOURCE_LOCK.isbeHeadings,
    "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/2aa6a46ebebaa14c194561340ae675fac3b835a4/isbe-headings.json"
  );
  const webster = JSON.parse(await readFile(new URL("../offline-library/webster-source-lock.json", import.meta.url), "utf8"));
  assert.equal(webster.source.commit, "7d4d908571d6ca532dc3936dbf6ce9994ee11f31");
  assert.equal(webster.source.files.length, 14);
  assert.ok(webster.source.files.every(file => file.path.startsWith("dictionaries/") && /^[a-f0-9]{40}$/.test(file.gitBlobSha)));
  const isbe = JSON.parse(await readFile(new URL("../offline-library/isbe-source-lock.json", import.meta.url), "utf8"));
  assert.equal(isbe.digitalSource.articles.gitBlobSha, "2f57fbe7944b79c0d24569659fcb41688e799263");
  assert.equal(isbe.digitalSource.headings.gitBlobSha, "2f761b82a4bfeb59f08df4de55e63308eef20bf7");
});
