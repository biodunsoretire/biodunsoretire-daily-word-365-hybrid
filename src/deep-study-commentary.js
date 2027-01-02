import { BOOKS, getReaderVerseCount } from "./data/programme-365.mjs";

const DB_NAME = "dw365-hybrid-study-resources";
// Keep in lockstep with deep-study-resources.js; both modules share this IndexedDB database.
const DB_VERSION = 4;
const STORE = "resources";
let dbPromise;
const chapterCache = new Map();

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Commentary storage is unavailable."));
  });
  return dbPromise;
}
async function read(key) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE, "readonly").objectStore(STORE).get(key);
    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error);
  });
}
async function write(key, value) {
  const database = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).put(value, key);
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error("Commentary could not be saved offline."));
  });
}
function extractText(value) {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(extractText).join("");
  if (typeof value === "object") {
    if (value.text != null) return extractText(value.text);
    if (value.content != null) return extractText(value.content);
    if (value.value != null) return extractText(value.value);
  }
  return "";
}
export async function loadBundledCommentaryChapter(slug, usfm, chapter) {
  const url = new URL("./offline-library/commentaries/" + slug + "/" + usfm + ".json.gz", document.baseURI);
  // Always use the original WebView fetch for a packaged asset. Do not mask a
  // missing/broken local pack with an online request: complete offline packs
  // are an acceptance requirement, so every local failure must be explicit.
  const assetFetch = typeof window !== "undefined" && typeof window.CapacitorWebFetch === "function"
    ? window.CapacitorWebFetch.bind(window)
    : fetch;
  let response;
  try {
    response = await assetFetch(url.href, { cache: "no-cache" });
  } catch (error) {
    throw new Error("OFFLINE COMMENTARY ASSET REQUEST FAILED: " + url.href + " — " +
      (error?.name || "Error") + ": " + (error?.message || String(error)));
  }
  if (!response.ok) {
    throw new Error("OFFLINE COMMENTARY ASSET HTTP " + response.status + " " +
      (response.statusText || "") + ": " + url.href);
  }

  let bytes;
  try {
    bytes = await response.arrayBuffer();
  } catch (error) {
    throw new Error("OFFLINE COMMENTARY ASSET BODY READ FAILED: " + url.href + " — " +
      (error?.name || "Error") + ": " + (error?.message || String(error)));
  }
  const signature = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength));
  let jsonText;
  try {
    if (signature[0] === 0x1f && signature[1] === 0x8b) {
      if (typeof DecompressionStream !== "function") {
        throw new Error("DecompressionStream(gzip) is unavailable in this Android WebView.");
      }
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      jsonText = await new Response(stream).text();
    } else {
      jsonText = new TextDecoder("utf-8").decode(bytes);
    }
  } catch (error) {
    throw new Error("OFFLINE COMMENTARY DECOMPRESSION FAILED: " + url.href + " — " +
      (error?.name || "Error") + ": " + (error?.message || String(error)));
  }

  let payload;
  try {
    payload = JSON.parse(jsonText);
  } catch (error) {
    throw new Error("OFFLINE COMMENTARY JSON PARSE FAILED: " + url.href + " — " +
      (error?.message || "invalid JSON"));
  }
  const chapterPayload = payload?.[String(chapter)];
  if (!chapterPayload || !chapterPayload.chapter || !Array.isArray(chapterPayload.chapter.content)) {
    throw new Error("OFFLINE COMMENTARY CHAPTER MISSING OR INVALID: " + slug + "/" + usfm +
      " chapter " + chapter + " in " + url.href);
  }
  return chapterPayload;
}
export async function loadOnlineCommentaryChapter(slug, usfm, chapter) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const url = "https://bible.helloao.org/api/c/" +
      encodeURIComponent(slug) + "/" + encodeURIComponent(usfm) + "/" + encodeURIComponent(chapter) + ".json";
    const response = await fetch(url, { cache: "no-store", signal: controller.signal });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Commentary source returned HTTP " + response.status + ".");
    const payload = await response.json();
    if (!payload?.chapter) throw new Error("The online commentary response did not contain a chapter.");
    return payload;
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("The online commentary request timed out. Check your connection and try again.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function splitCommentaryForTts(value, maxChars = 2400) {
  const text = String(value ?? "").replace(/\\s+/gu, " ").trim();
  if (!text) return [];
  if (!Number.isInteger(maxChars) || maxChars < 32) {
    throw new RangeError("TTS chunk size must be an integer of at least 32 characters.");
  }

  const sentences = text.match(/[^.!?]+[.!?]+(?:["'”’)]*)|[^.!?]+$/gu) || [text];
  const chunks = [];
  let current = "";
  const flush = () => {
    if (current) chunks.push(current);
    current = "";
  };

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;
    if (sentence.length <= maxChars) {
      if (!current) current = sentence;
      else if (current.length + 1 + sentence.length <= maxChars) current += " " + sentence;
      else { flush(); current = sentence; }
      continue;
    }

    flush();
    for (const word of sentence.split(/\\s+/u)) {
      if (word.length > maxChars) {
        flush();
        for (let offset = 0; offset < word.length; offset += maxChars) {
          chunks.push(word.slice(offset, offset + maxChars));
        }
      } else if (!current) current = word;
      else if (current.length + 1 + word.length <= maxChars) current += " " + word;
      else { flush(); current = word; }
    }
    flush();
  }
  flush();
  return chunks;
}

export function parseCommentaryChapter(data, slug, usfm, chapter) {
  const sections = [];
  const content = data?.chapter?.content;
  const isHenry = slug === "matthew-henry";
  if (data?.chapter?.introduction) {
    sections.push({ id:"INTRO", label:"Chapter Introduction / Overview", text:String(data.chapter.introduction).trim(), startVerse:null, endVerse:null });
  }
  if (!Array.isArray(content)) return sections;
  const entries = content
    .filter(item => item?.type === "verse" && Number.isFinite(Number(item.number)))
    .map(item => ({ verse:Number(item.number), text:extractText(item.content) }))
    .filter(item => item.text);
  let paragraphNumber = 1;
  entries.forEach((entry, index) => {
    const next = entries[index + 1]?.verse;
    const endVerse = isHenry
      ? (Number.isFinite(next) ? Math.max(entry.verse, next - 1) : getReaderVerseCount(usfm, chapter))
      : entry.verse;
    sections.push({
      id:"V" + entry.verse + "_" + index,
      label:isHenry
        ? "Paragraph " + paragraphNumber++ + " (Starting at v. " + entry.verse + (endVerse > entry.verse ? "; through v. " + endVerse : "") + ")"
        : "Verse " + entry.verse + " (" + usfm + " " + chapter + ":" + entry.verse + ")",
      text:entry.text,
      startVerse:entry.verse,
      endVerse
    });
  });
  return sections;
}
export async function getCommentaryChapter(bookName, chapter, slug) {
  const book = BOOKS.find(row => row[1].toLowerCase() === String(bookName).toLowerCase());
  if (!book) throw new Error("Commentary book reference is not recognised.");
  if (!["matthew-henry","john-gill"].includes(slug)) throw new Error("Unknown commentary source.");
  const chapterNumber = Number(chapter);
  if (!Number.isInteger(chapterNumber) || chapterNumber < 1 || chapterNumber > book[2]) throw new Error("Invalid commentary chapter.");
  // v5 recalculates terminal Matthew Henry paragraph ranges through the final chapter verse.
  const cacheKey = "commentary-v6:" + slug + ":" + book[3] + ":" + chapterNumber;
  if (chapterCache.has(cacheKey)) return chapterCache.get(cacheKey);
  const saved = await read(cacheKey);
  if (Array.isArray(saved)) {
    chapterCache.set(cacheKey, saved);
    return saved;
  }
  let data = await loadBundledCommentaryChapter(slug, book[3], chapterNumber);
  let source = "bundled offline pack";
  if (!data) {
    source = "online verified commentary source";
    data = await loadOnlineCommentaryChapter(slug, book[3], chapterNumber);
  }
  if (!data) {
    throw new Error("This chapter is not present in the bundled " + slug + " pack or the online commentary source.");
  }
  const sections = parseCommentaryChapter(data, slug, book[3], chapterNumber);
  if (!sections.length) throw new Error("The " + source + " returned no readable commentary sections for this chapter.");
  await write(cacheKey, sections);
  chapterCache.set(cacheKey, sections);
  return sections;
}
export async function prepareCommentaryOffline(bookName, chapter, onProgress = () => {}) {
  const results = {};
  for (const slug of ["matthew-henry","john-gill"]) {
    onProgress(slug);
    results[slug] = await getCommentaryChapter(bookName, chapter, slug);
  }
  return results;
}
