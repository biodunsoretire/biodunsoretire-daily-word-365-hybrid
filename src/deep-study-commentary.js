import { BOOKS } from "./data/programme-365.mjs";

const DB_NAME = "dw365-hybrid-study-resources";
const DB_VERSION = 1;
const STORE = "resources";
const API_ROOT = "https://bible.helloao.org/api";
const SOURCE = API_ROOT + "/c";
const PUBLIC_DOMAIN_MARK = "https://creativecommons.org/publicdomain/mark/1.0/";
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
const COMMENTARY_HASHES = {
  "john-gill": "0e81a2501864d62b751403c475ab1e7392f1526eb4eebca09faeab3b36c1949c",
  "matthew-henry": "dd7ed69db2c66469328b6b397f352ad9b8de7b693e33fd848ef2cfb57a97f967"
};
export function isPublicDomainCommentaryRecord(record, slug) {
  return !!record &&
    record.id === slug &&
    record.licenseUrl === PUBLIC_DOMAIN_MARK &&
    record.sha256 === COMMENTARY_HASHES[slug] &&
    record.textDirection === "ltr";
}
async function ensureCommentaryRights(slug) {
  const rightsKey = "commentary-rights-v1:" + slug;
  const cached = await read(rightsKey);
  if (isPublicDomainCommentaryRecord(cached, slug)) return cached;
  const response = await fetch(API_ROOT + "/available_commentaries.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("Commentary licence metadata could not be verified (" + response.status + ").");
  const catalogue = await response.json();
  const record = Array.isArray(catalogue?.commentaries)
    ? catalogue.commentaries.find(item => item?.id === slug)
    : null;
  if (!isPublicDomainCommentaryRecord(record, slug)) {
    throw new Error("The current licence metadata does not clear " + slug + " for redistribution.");
  }
  await write(rightsKey, {
    id: record.id,
    licenseUrl: record.licenseUrl,
    sha256: record.sha256 || "",
    website: record.website || "",
    verifiedAt: new Date().toISOString()
  });
  return record;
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
    const endVerse = isHenry && Number.isFinite(next) ? Math.max(entry.verse, next - 1) : entry.verse;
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
  await ensureCommentaryRights(slug);
  const chapterNumber = Number(chapter);
  if (!Number.isInteger(chapterNumber) || chapterNumber < 1 || chapterNumber > book[2]) throw new Error("Invalid commentary chapter.");
  const cacheKey = "commentary-v2:" + slug + ":" + book[3] + ":" + chapterNumber;
  if (chapterCache.has(cacheKey)) return chapterCache.get(cacheKey);
  const saved = await read(cacheKey);
  if (Array.isArray(saved)) {
    chapterCache.set(cacheKey, saved);
    return saved;
  }
  const response = await fetch(SOURCE + "/" + slug + "/" + book[3] + "/" + chapterNumber + ".json");
  if (!response.ok) {
    if (response.status === 404) {
      await write(cacheKey, []);
      chapterCache.set(cacheKey, []);
      return [];
    }
    throw new Error("Commentary download failed (" + response.status + ").");
  }
  const data = await response.json();
  const sections = parseCommentaryChapter(data, slug, book[3], chapterNumber);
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
