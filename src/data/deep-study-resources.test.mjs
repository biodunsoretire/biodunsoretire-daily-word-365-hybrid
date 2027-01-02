import test from "node:test";
import assert from "node:assert/strict";
import { parseWebsterCsv, websterPartFor, getISBEArticles, getISBEIndex, RESOURCE_SOURCE_LOCK } from "../deep-study-resources.js";
import { gzipSync } from "node:zlib";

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

test("the original 1915 ISBE archive and headword index load and cache", async () => {
  const previousFetch = globalThis.fetch;
  const previousIndexedDB = globalThis.indexedDB;
  const values = new Map();
  const database = {
    objectStoreNames: { contains: () => true },
    transaction() {
      const transaction = {};
      const store = {
        get(key) {
          const request = {};
          queueMicrotask(() => { request.result = values.get(key); request.onsuccess?.(); });
          return request;
        },
        put(value, key) {
          values.set(key, value);
          queueMicrotask(() => transaction.oncomplete?.());
        }
      };
      transaction.objectStore = () => store;
      return transaction;
    }
  };
  let requestedDatabaseVersion = null;
  globalThis.indexedDB = {
    open(_name, version) {
      requestedDatabaseVersion = version;
      const request = {};
      queueMicrotask(() => { request.result = database; request.onsuccess?.(); });
      return request;
    }
  };
  const articles = Array.from({ length: 9001 }, (_, index) => ({ key: "ARTICLE " + index, text: "1915 edition test text" }));
  const archive = gzipSync(Buffer.from(JSON.stringify(articles)));
  const requested = [];
  globalThis.fetch = async url => {
    requested.push(String(url));
    if (String(url).endsWith("/isbe-headings.json")) {
      return { ok: true, status: 200, json: async () => ["ABRAHAM", "MOUNT SINAI", ...Array.from({ length: 8999 }, (_, index) => "TEST HEADING " + index)] };
    }
    if (String(url).endsWith("/isbe.json.gz")) {
      return { ok: true, status: 200, body: new Response(archive).body };
    }
    throw new Error("Unexpected ISBE source URL: " + url);
  };
  try {
    const index = await getISBEIndex();
    assert.equal(requestedDatabaseVersion, 4, "study resources must use database version 4 for the ISBE archive/index cache migration");
    assert.ok(index.some(([normalised]) => normalised === "abraham"));
    const loaded = await getISBEArticles();
    assert.equal(loaded.length, 9001);
    assert.equal(loaded[0].key, "ARTICLE 0");
    assert.ok(requested.includes("https://raw.githubusercontent.com/biodunsoretire/bible-study-app/2aa6a46ebebaa14c194561340ae675fac3b835a4/isbe-headings.json"));
    assert.ok(requested.includes("https://raw.githubusercontent.com/biodunsoretire/bible-study-app/d3defc46503a1f9100df1a6e0b892e4cd9cb2e86/isbe.json.gz"));
  } finally {
    globalThis.fetch = previousFetch;
    if (previousIndexedDB === undefined) delete globalThis.indexedDB;
    else globalThis.indexedDB = previousIndexedDB;
  }
});


test("study resource runtime URLs are pinned to the audited immutable source snapshots", () => {
  assert.equal(RESOURCE_SOURCE_LOCK.websterBase, "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/7d4d908571d6ca532dc3936dbf6ce9994ee11f31");
  assert.equal(RESOURCE_SOURCE_LOCK.isbeArticles, "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/d3defc46503a1f9100df1a6e0b892e4cd9cb2e86/isbe.json.gz");
  assert.equal(RESOURCE_SOURCE_LOCK.isbeHeadings, "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/2aa6a46ebebaa14c194561340ae675fac3b835a4/isbe-headings.json");
});
