const WEBSTER_SOURCE = "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/7d4d908571d6ca532dc3936dbf6ce9994ee11f31";
const ISBE_ARTICLES_SOURCE = "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/d3defc46503a1f9100df1a6e0b892e4cd9cb2e86/isbe.json.gz";
const ISBE_HEADINGS_SOURCE = "https://raw.githubusercontent.com/biodunsoretire/bible-study-app/2aa6a46ebebaa14c194561340ae675fac3b835a4/isbe-headings.json";
export const RESOURCE_SOURCE_LOCK = Object.freeze({ websterBase: WEBSTER_SOURCE, isbeArticles: ISBE_ARTICLES_SOURCE, isbeHeadings: ISBE_HEADINGS_SOURCE });
const DB_NAME = "dw365-hybrid-study-resources";
// Version 2 may already exist on devices from earlier app builds; never request a lower version.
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
let isbeCache = null;
let isbeArticlesPromise = null;
let isbeIndexPromise = null;
let isbeMatcher = null;
let isbeRegex = null;

function db() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = event => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE);
      // Clear stale ISBE entries from earlier test builds before restoring the pinned 1915 archive.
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
    const csv = await fetchText(WEBSTER_SOURCE + "/dictionaries/" + filename);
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
      const csv = await fetchText(WEBSTER_SOURCE + "/dictionaries/" + filename);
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
export async function getISBEArticles() {
  if (isbeCache) return isbeCache;
  if (isbeArticlesPromise) return isbeArticlesPromise;
  isbeArticlesPromise = (async () => {
    const cached = await get("isbe-articles-1915");
    if (Array.isArray(cached) && cached.length > 9000) {
      isbeCache = cached;
      return cached;
    }
    const articles = await fetchResource(ISBE_ARTICLES_SOURCE, { cache: "no-cache" }, 90000, async response => {
      if (!response.ok) throw new Error("The ISBE 1915 archive could not be downloaded (" + response.status + ").");
      if (typeof DecompressionStream !== "function") throw new Error("This Android WebView does not support compressed archive extraction.");
      const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
      return JSON.parse(await new Response(stream).text());
    });
    if (!Array.isArray(articles) || articles.length < 9000) throw new Error("The ISBE archive appears incomplete.");
    await put("isbe-articles-1915", articles);
    isbeCache = articles;
    return articles;
  })();
  try { return await isbeArticlesPromise; }
  catch (error) { isbeArticlesPromise = null; throw error; }
}
export async function prepareISBEOffline() {
  await getISBEIndex();
  const articles = await getISBEArticles();
  return articles.length;
}
const STOPWORDS = new Set("about above after again against all also an and any are around as at away back be because been before being below between both but by came can come could did do does doing down during each even every few for from further get give go had has have he her here hers herself him himself his how however i if in into is it its itself just keep kind know large last later less like little long made make many may me might more most much must my myself near neither never no nor not now of off often on once one only or other our ours ourselves out over own part perhaps put quite rather really same see seem she should since so some such take than that the their theirs them themselves then there these they this those through thus to too under until up upon us use used using very was we were what when where which while who whom whose why will with within without would you your yours".split(/\s+/));
const SENTENCE_START_NAMES = new Set("aaron abraham abram absalom achan adam adonijah agabus ahab ahaz ahaziah alexander amalek ammon amos ananias andrew anna apollos aquila asa asaph asenath asher baal balaam balak barabbas barnabas bartholomew baruch bathsheba benjamin boaz caiaphas caleb candace daniel david deborah delilah elijah elisha elizabeth enoch esther ezekiel ezra gabriel gideon goliath habakkuk haman hannah hezekiah herod isaac isaiah ishmael israel jacob james jehoshaphat jehu jeremiah jericho jesus jezebel joab job joel john jonah jonathan joseph joshua josiah judah judas luke malachi mary matthew melchizedek micah miriam moses naaman nahum nahor naphtali nebuchadnezzar nehemiah nicodemus noah paul peter pharaoh pharisees phinehas pilate rebecca rehoboam reuben samson samuel saul satan seth solomon stephen thomas timothy uriah uziah zechariah zebedee zedekiah zion".split(/\s+/));
const BIBLICAL_CONCEPTS = new Set("altar altars angel angels ark atonement baptism baptisms blood blessing blessings brethren cherub cherubim church churches covenant covenants creation devil disciples doctrine doctrines faith fasting flesh forgiveness gentiles glory gospel grace heaven heavens hell holy ghost incense israelites kingdom kingdoms lamb law laws mercy messiah miracle miracles offering offerings prophet prophets prophecy priest priests redemption resurrection sabbath sabbaths sacrifice sacrifices salvation satan scripture scriptures sin sins soul souls spirit spirits tabernacle temple temples testament tithe tithes worship worshipping".split(/\s+/));
function normalize(value) { return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
export async function getISBEIndex() {
  if (isbeMatcher) return isbeMatcher;
  if (isbeIndexPromise) return isbeIndexPromise;
  isbeIndexPromise = (async () => {
    let headings = await get("isbe-headings-1915");
    if (!Array.isArray(headings) || headings.length < 9000) {
      headings = await fetchResource(ISBE_HEADINGS_SOURCE, { cache: "no-cache" }, 20000, async response => {
        if (!response.ok) throw new Error("The ISBE headword index could not be downloaded (" + response.status + ").");
        return response.json();
      });
      if (!Array.isArray(headings) || headings.length < 9000) throw new Error("The ISBE headword index appears incomplete.");
      await put("isbe-headings-1915", headings);
    }
    const keys = new Map();
    for (const articleKey of headings) {
      for (const alias of String(articleKey || "").split(/\s*;\s*/)) {
        const term = alias.replace(/\s*\(\d+\)\s*$/, "").trim();
        const words = term.split(/\s+/).filter(Boolean);
        if (!term || (words.length === 1 && (words[0].length < 3 || STOPWORDS.has(words[0].toLowerCase())))) continue;
        const normalized = normalize(term);
        if (normalized && !keys.has(normalized)) keys.set(normalized, articleKey);
      }
    }
    isbeMatcher = [...keys.entries()].sort((a, b) => b[0].length - a[0].length);
    const escaped = value => value.replace(/[.*+?^\${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "[\\s-]+");
    const alternatives = isbeMatcher.map(([normalized]) => escaped(normalized)).join("|");
    isbeRegex = alternatives ? new RegExp("\\b(" + alternatives + ")\\b", "gi") : null;
    return isbeMatcher;
  })();
  try { return await isbeIndexPromise; }
  catch (error) { isbeIndexPromise = null; throw error; }
}
export async function findISBEEntities(text) {
  const keys = await getISBEIndex();
  const source = String(text || "");
  if (!isbeRegex || !source) return [];
  const byNormalized = new Map(keys);
  const candidates = [];
  const occupied = [];
  isbeRegex.lastIndex = 0;
  let match;
  while ((match = isbeRegex.exec(source))) {
    const normalized = normalize(match[0]);
    const key = byNormalized.get(normalized);
    if (!key) continue;
    const start = match.index, end = start + match[0].length;
    if (occupied.some(range => start < range[1] && end > range[0])) continue;
    if (normalized.split(" ").length === 1) {
      const looksLikeName = /^[A-Z]/.test(match[0]);
      const concept = BIBLICAL_CONCEPTS.has(normalized);
      if (!looksLikeName && !concept) continue;
      const before = source.slice(0, start);
      const sentenceStart = !before.trim() || /[.!?][\\s"')\\]]*$/.test(before);
      if (sentenceStart && !SENTENCE_START_NAMES.has(normalized) && !concept) continue;
    }
    candidates.push({ start, end, text: match[0], key });
    occupied.push([start, end]);
  }
  return candidates;
}
export async function getISBEArticle(key) {
  const articles = await getISBEArticles();
  return articles.find(article => article.key === key) ||
    articles.find(article => String(article.key || "").toLowerCase() === String(key || "").toLowerCase()) || null;
}
