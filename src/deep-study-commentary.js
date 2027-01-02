import { BOOKS } from "./data/programme-365.mjs";

const DB_NAME = "dw365-hybrid-study-resources";
const DB_VERSION = 1;
const STORE = "resources";
const COMMENTARY_PACK_VERSION = "v3";
const PACK_ROOT = "/offline-library/commentaries";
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
  entries.forEach((entry, index) => {
    const next = entries[index + 1]?.verse;
    const endVerse = isHenry && Number.isFinite(next) ? Math.max(entry.verse, next - 1) : entry.verse;
    sections.push({
      id:"V" + entry.verse + "_" + index,
      label:isHenry
        ? "Paragraph starting at verse " + entry.verse + (endVerse > entry.verse ? "; through verse " + endVerse : "")
        : "Verse " + entry.verse + " (" + usfm + " " + chapter + ":" + entry.verse + ")",
      text:entry.text,
      startVerse:entry.verse,
      endVerse
    });
  });
  return sections;
}
export function parseBundledCommentaryPack(pack, slug, usfm, chapterNumber) {
  const payload = pack?.[String(chapterNumber)];
  if (!payload?.chapter || !Array.isArray(payload.chapter.content)) {
    throw new Error("The bundled " + slug + " commentary is incomplete for " + usfm + " " + chapterNumber + ".");
  }
  return parseCommentaryChapter(payload, slug, usfm, chapterNumber);
}
async function loadBundledChapter(slug, usfm, chapterNumber) {
  const url = PACK_ROOT + "/" + slug + "/" + usfm + ".json.gz";
  const response = await fetch(url, { cache: "force-cache" });
  if (!response.ok) {
    if (response.status === 404) return [];
    throw new Error("The offline " + slug + " commentary pack could not be read (" + response.status + ").");
  }
  if (typeof DecompressionStream !== "function") {
    throw new Error("This Android WebView cannot open the compressed offline commentary pack.");
  }
  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  const pack = JSON.parse(await new Response(stream).text());
  return parseBundledCommentaryPack(pack, slug, usfm, chapterNumber);
}
export async function getCommentaryChapter(bookName, chapter, slug) {
  const book = BOOKS.find(row => row[1].toLowerCase() === String(bookName).toLowerCase());
  if (!book) throw new Error("Commentary book reference is not recognised.");
  if (!["matthew-henry","john-gill"].includes(slug)) throw new Error("Unknown commentary source.");
  const chapterNumber = Number(chapter);
  if (!Number.isInteger(chapterNumber) || chapterNumber < 1 || chapterNumber > book[2]) throw new Error("Invalid commentary chapter.");
  const cacheKey = "commentary-" + COMMENTARY_PACK_VERSION + ":" + slug + ":" + book[3] + ":" + chapterNumber;
  if (chapterCache.has(cacheKey)) return chapterCache.get(cacheKey);
  const saved = await read(cacheKey);
  if (Array.isArray(saved)) {
    chapterCache.set(cacheKey, saved);
    return saved;
  }
  const sections = await loadBundledChapter(slug, book[3], chapterNumber);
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
