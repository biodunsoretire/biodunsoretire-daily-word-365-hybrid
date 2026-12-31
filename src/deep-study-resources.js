const SOURCE = "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/main";
const ISBE_ARTICLES_SOURCE = "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/d3defc46503a1f9100df1a6e0b892e4cd9cb2e86/isbe.json.gz";
const ISBE_HEADINGS_SOURCE = "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/2aa6a46ebebaa14c194561340ae675fac3b835a4/isbe-headings.json";
const DB_NAME = "dw365-hybrid-study-resources";
// Version 2 may already exist on devices from earlier app builds; never request a lower version.
const DB_VERSION = 3;
const STORE = "resources";
const WEBSTER_BOUNDS = [
  ["a","bark-bared"],["bark-bound","circumstantiality"],["circumstantially","demoniacs"],
  ["demonocracy","eudialyte"],["eudiometer","gravity"],["gravy","instanced"],
  ["instant","misbehave"],["misbehaved","perniciously"],["perniciousness","refluctuation"],
  ["refluence","slippery"],["slippy","tithe-paying"],["tithed","venust"],
  ["veracious","workman"],["workmanlike","zymome"]
];
let dbPromise;
let isbeCache = null;
let isbeArticlesPromise = null;
let isbeIndexPromise = null;
let isbeMatcher = null;
let isbeRegex = null;

function db() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE);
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
