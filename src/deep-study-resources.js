const SOURCE = "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/main";
const DB_NAME = "dw365-hybrid-study-resources";
// Version 4 removes any ISBE archive/index cached by earlier test builds while preserving Webster data.
const DB_VERSION = 4;
const STORE = "resources";
const WEBSTER_BOUNDS = [
  ["a","bark-bared"],["bark-bound","circumstantiality"],["circumstantially","demoniacs"],
  ["demonocracy","eudialyte"],["eudiometer","gravity"],["gravy","instanced"],
  ["instant","misbehave"],["misbehaved","perniciously"],["perniciousness","refluctuation"],
  ["refluence","slippery"],["slippy","tithe-paying"],["tithed","venust"],
  ["veracious","workman"],["workmanlike","zymome"]
];
let dbPromise;

function db() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = event => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE);
      if (event.oldVersion < 4 && database.objectStoreNames.contains(STORE)) {
        const store = event.target.transaction.objectStore(STORE);
        store.delete("isbe-articles-1915");
        store.delete("isbe-headings-1915");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Study resource storage is unavailable."));
  });
  return dbPromise;
}
async function get(key) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE, "readonly").objectStore(STORE).get(key);
    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error);
  });
}
async function put(key, value) {
  const database = await db();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE, "readwrite");
    transaction.objectStore(STORE).put(value, key);
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error("Could not save the study resource."));
  });
}
async function fetchResource(url, options = {}, timeoutMs = 30000, consume = response => response) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return await consume(response);
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("The study resource download timed out. Check your connection and try again.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
async function fetchText(url) {
  return fetchResource(url, { cache: "no-cache" }, 30000, response => {
    if (!response.ok) throw new Error("Resource download failed (" + response.status + ").");
    return response.text();
  });
}
export function parseWebsterCsv(csv) {
  const entries = Object.create(null);
  for (const line of csv.split(/\r?\n/)) {
    if (!line.startsWith('"')) continue;
    const splitAt = line.indexOf('","');
    if (splitAt < 2 || !line.endsWith('"')) continue;
    const word = line.slice(1, splitAt).replace(/""/g, '"').trim().toLowerCase();
    const definition = line.slice(splitAt + 3, -1).replace(/""/g, '"');
    if (word) entries[word] = definition;
  }
  return entries;
}
export function websterPartFor(word) {
  const key = String(word || "").toLowerCase().trim();
  return WEBSTER_BOUNDS.findIndex(([first, last]) => key >= first && key <= last);
}
export async function getWebsterEntry(word) {
  const key = String(word || "").toLowerCase().trim();
  if (!key) return null;
  const index = websterPartFor(key);
  if (index < 0) return null;
  const partKey = "webster-part-" + String(index + 1).padStart(2, "0");
  let entries = await get(partKey);
  if (!entries) {
    const filename = "webster1828-" + String(index + 1).padStart(2, "0") + ".csv";
    const csv = await fetchText(SOURCE + "/dictionaries/" + filename);
    entries = parseWebsterCsv(csv);
    if (Object.keys(entries).length < 300) throw new Error("The Webster 1828 data segment appears incomplete.");
    await put(partKey, entries);
    await put("webster-part-index", { savedAt: Date.now(), count: Object.keys(entries).length });
  }
  return entries[key] || null;
}
export async function prepareWebsterOffline(onProgress = () => {}) {
  let total = 0;
  for (let i = 0; i < WEBSTER_BOUNDS.length; i++) {
    const key = "webster-part-" + String(i + 1).padStart(2, "0");
    let entries = await get(key);
    if (!entries) {
      const filename = "webster1828-" + String(i + 1).padStart(2, "0") + ".csv";
      const csv = await fetchText(SOURCE + "/dictionaries/" + filename);
      entries = parseWebsterCsv(csv);
      if (Object.keys(entries).length < 300) throw new Error("Webster segment " + (i + 1) + " appears incomplete.");
      await put(key, entries);
    }
    total += Object.keys(entries).length;
    onProgress(i + 1, WEBSTER_BOUNDS.length);
  }
  await put("webster-part-index", { savedAt: Date.now(), count: total });
  return total;
}
// The 1915 edition and pinned source files are identified. Do not distribute the archive
// until contributor-level and territorial rights have been reviewed for the app's markets.
// The database upgrade also removes archive/index entries left by earlier test builds.
const ISBE_RIGHTS_HOLD_MESSAGE = "The 1915 ISBE edition is identified, but offline redistribution is temporarily unavailable pending review of contributor rights and applicable territorial copyright terms. No later revised edition is included.";
export async function getISBEArticles() {
  throw new Error(ISBE_RIGHTS_HOLD_MESSAGE);
}
export async function prepareISBEOffline() {
  throw new Error(ISBE_RIGHTS_HOLD_MESSAGE);
}
export async function getISBEIndex() {
  throw new Error(ISBE_RIGHTS_HOLD_MESSAGE);
}
export async function findISBEEntities() {
  throw new Error(ISBE_RIGHTS_HOLD_MESSAGE);
}
export async function getISBEArticle() {
  throw new Error(ISBE_RIGHTS_HOLD_MESSAGE);
}
