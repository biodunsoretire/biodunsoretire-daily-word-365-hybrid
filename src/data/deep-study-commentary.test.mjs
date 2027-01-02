import test from "node:test";
import assert from "node:assert/strict";
import { parseCommentaryChapter, splitCommentaryForTts, loadOnlineCommentaryChapter, loadBundledCommentaryChapter, getCommentaryChapter } from "../deep-study-commentary.js";
import { gzipSync } from "node:zlib";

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
  assert.equal(sections[2].label, "Paragraph 2 (Starting at v. 7; through v. 31)");
  assert.equal(sections[1].startVerse, 2);
  assert.equal(sections[1].endVerse, 6);
  assert.equal(sections[2].startVerse, 7);
  assert.equal(sections[2].endVerse, 31);
  assert.equal(sections[1].text, "The first commentary paragraph.");
});

test("Matthew Henry Ruth 2 final section covers verses 17-23", () => {
  const ruth = {
    chapter: {
      content: [
        { type:"verse", number:1, content:[{text:"The first section."}] },
        { type:"verse", number:4, content:[{text:"The second section."}] },
        { type:"verse", number:17, content:[{text:"Ruth finishes her day's work and reports to Naomi."}] }
      ]
    }
  };
  const sections = parseCommentaryChapter(ruth, "matthew-henry", "RUT", 2);
  const finalSection = sections.at(-1);
  assert.equal(finalSection.startVerse, 17);
  assert.equal(finalSection.endVerse, 23);
  assert.equal(finalSection.label, "Paragraph 3 (Starting at v. 17; through v. 23)");
  assert.match(finalSection.text, /reports to Naomi/);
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
  assert.deepEqual(henry.slice(1).map(row => [row.startVerse, row.endVerse]), [[2, 6], [7, 31]]);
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


test("online commentary fallback loads the documented chapter endpoint", async () => {
  const originalFetch = globalThis.fetch;
  let requested = "";
  globalThis.fetch = async url => {
    requested = String(url);
    return { ok:true, status:200, json:async()=>({ chapter:{ content:[{ type:"verse", number:1, content:[{ text:"Verified online commentary." }] }] } }) };
  };
  try {
    const payload = await loadOnlineCommentaryChapter("john-gill","GEN",1);
assert.equal(requested,"https://bible.helloao.org/api/c/john-gill/GEN/1.json");
    assert.equal(payload.chapter.content[0].number,1);
  } finally { globalThis.fetch = originalFetch; }
});

test("online commentary fallback treats a missing chapter as unavailable", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok:false, status:404 });
  try { assert.equal(await loadOnlineCommentaryChapter("john-gill","GEN",999),null); }
  finally { globalThis.fetch = originalFetch; }
});

test("Matthew Henry Song of Solomon is available through the documented fallback", async () => {
  const originalFetch = globalThis.fetch;
  let requested = "";
  globalThis.fetch = async url => {
    requested = String(url);
    return { ok:true, status:200, json:async()=>({ chapter:{ content:[{ type:"verse", number:1, content:[{ text:"Song of Solomon commentary." }] }] } }) };
  };
  try {
    const payload = await loadOnlineCommentaryChapter("matthew-henry","SNG",1);
    assert.equal(requested,"https://bible.helloao.org/api/c/matthew-henry/SNG/1.json");
    assert.equal(payload.chapter.content[0].content[0].text,"Song of Solomon commentary.");
  } finally { globalThis.fetch = originalFetch; }
});


test("fresh-install airplane-mode loading reads uncached chapters from both bundled commentary packs", async () => {
  const previousFetch = globalThis.fetch;
  const previousIndexedDB = globalThis.indexedDB;
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  globalThis.document = { baseURI: "https://dailyword365.example/index.html" };
  const saved = new Map();
  const database = {
    objectStoreNames: { contains: () => true },
    transaction() {
      const transaction = {};
      transaction.objectStore = () => ({
        get(key) {
          const request = {};
          queueMicrotask(() => { request.result = saved.get(key); request.onsuccess?.(); });
          return request;
        },
        put(value, key) {
          saved.set(key, value);
          queueMicrotask(() => transaction.oncomplete?.());
        }
      });
      return transaction;
    }
  };
  globalThis.indexedDB = {
    open() {
      const request = {};
      queueMicrotask(() => { request.result = database; request.onsuccess?.(); });
      return request;
    }
  };
  const bundleRequests = [];
  const networkRequests = [];
  globalThis.window = {
    CapacitorWebFetch: async url => {
      const address = String(url);
      bundleRequests.push(address);
      const chapterPack = {
        "2": {
          chapter: {
            introduction: "Bundled offline chapter introduction.",
            content: [{ type: "verse", number: 1, content: [{ text: "Complete bundled commentary text." }] }]
          }
        }
      };
      const jsonBytes = Buffer.from(JSON.stringify(chapterPack));
      return new Response(address.includes("/john-gill/") ? jsonBytes : gzipSync(jsonBytes));
    }
  };
  // Simulate CapacitorHttp's patched global fetch: local assets must not go
  // through this native HTTP proxy, and the offline test has no network.
  globalThis.fetch = async url => {
    networkRequests.push(String(url));
    throw new Error("Network is disabled in this test.");
  };
  try {
    for (const slug of ["matthew-henry", "john-gill"]) {
      const sections = await getCommentaryChapter("Genesis", 2, slug);
      assert.ok(sections.some(section => section.text.includes("Complete bundled commentary text.")), slug + " uncached chapter must load from its bundled archive");
      assert.ok(bundleRequests.some(url => url.includes("/" + slug + "/GEN.json.gz")), slug + " bundled archive must be requested");
    }
    assert.deepEqual(networkRequests, [], "offline chapter loading must not depend on the online commentary API");
  } finally {
    globalThis.fetch = previousFetch;
    if (previousIndexedDB === undefined) delete globalThis.indexedDB;
    else globalThis.indexedDB = previousIndexedDB;
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});


async function withBundledAssetFetch(fetcher, run) {
  const previousDocument = globalThis.document;
  const previousWindow = globalThis.window;
  globalThis.document = { baseURI: "https://localhost/index.html" };
  globalThis.window = { CapacitorWebFetch: fetcher };
  try { await run(); }
  finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
}

test("bundled commentary request rejection reports the exact packaged URL", async () => {
  await withBundledAssetFetch(async () => { throw new TypeError("Failed to fetch"); }, async () => {
    await assert.rejects(
      loadBundledCommentaryChapter("matthew-henry", "SNG", 1),
      error => error.message.includes("OFFLINE COMMENTARY ASSET REQUEST FAILED") &&
        error.message.includes("https://localhost/offline-library/commentaries/matthew-henry/SNG.json.gz") &&
        error.message.includes("Failed to fetch")
    );
  });
});

test("bundled commentary HTTP 404 is explicit and cannot trigger an online fallback", async () => {
  await withBundledAssetFetch(async () => new Response("missing", { status:404 }), async () => {
    await assert.rejects(
      loadBundledCommentaryChapter("john-gill", "SNG", 1),
      error => error.message.includes("OFFLINE COMMENTARY ASSET HTTP 404") &&
        error.message.includes("/john-gill/SNG.json.gz")
    );
  });
});

test("bundled commentary reports invalid JSON separately from fetch failures", async () => {
  await withBundledAssetFetch(async () => new Response("{not-json"), async () => {
    await assert.rejects(
      loadBundledCommentaryChapter("matthew-henry", "GEN", 1),
      error => error.message.includes("OFFLINE COMMENTARY JSON PARSE FAILED") &&
        error.message.includes("/matthew-henry/GEN.json.gz")
    );
  });
});

test("bundled commentary rejects an absent chapter payload after successful JSON parsing", async () => {
  await withBundledAssetFetch(async () => new Response(JSON.stringify({ "2": { chapter: { content: [] } } })), async () => {
    await assert.rejects(
      loadBundledCommentaryChapter("john-gill", "SNG", 1),
      error => error.message.includes("OFFLINE COMMENTARY CHAPTER MISSING OR INVALID") &&
        error.message.includes("chapter 1")
    );
  });
});
