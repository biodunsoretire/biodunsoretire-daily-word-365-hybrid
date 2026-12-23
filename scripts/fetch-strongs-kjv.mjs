const BASE = "https://bibleengine.org/v1/kjv";
const output = new URL("../www/offline-library/bible/KJV-Strong/", import.meta.url);
const countsUrl = new URL("../www/offline-library/bible/KJV/verse-counts.json", import.meta.url);
const verseCounts = JSON.parse(await (await import("node:fs/promises")).readFile(countsUrl, "utf8"));

const books = [
  ["GEN",50],["EXO",40],["LEV",27],["NUM",36],["DEU",34],["JOS",24],["JDG",21],["RUT",4],
  ["1SA",31],["2SA",24],["1KI",22],["2KI",25],["1CH",29],["2CH",36],["EZR",10],["NEH",13],
  ["EST",10],["JOB",42],["PSA",150],["PRO",31],["ECC",12],["SNG",8],["ISA",66],["JER",52],
  ["LAM",5],["EZK",48],["DAN",12],["HOS",14],["JOL",3],["AMO",9],["OBA",1],["JON",4],
  ["MIC",7],["NAM",3],["HAB",3],["ZEP",3],["HAG",2],["ZEC",14],["MAL",4],["MAT",28],
  ["MRK",16],["LUK",24],["JHN",21],["ACT",28],["ROM",16],["1CO",16],["2CO",13],["GAL",6],
  ["EPH",6],["PHP",4],["COL",4],["1TH",5],["2TH",3],["1TI",6],["2TI",4],["TIT",3],
  ["PHM",1],["HEB",13],["JAS",5],["1PE",5],["2PE",3],["1JN",5],["2JN",1],["3JN",1],
  ["JUD",1],["REV",22]
];

const fs = await import("node:fs/promises");
await fs.mkdir(output, { recursive: true });
const jobs = [];
for (let bookNo = 1; bookNo <= books.length; bookNo++) {
  const [bookId, chapters] = books[bookNo - 1];
  if (!verseCounts[bookId] || Object.keys(verseCounts[bookId]).length !== chapters) {
    throw new Error("Existing KJV verse-count metadata is incomplete for " + bookId);
  }
  for (let chapter = 1; chapter <= chapters; chapter++) {
    jobs.push({ bookId, bookNo, chapter, expected: Number(verseCounts[bookId][String(chapter)]) });
  }
}

let cursor = 0;
let completed = 0;
const failures = [];
async function worker() {
  while (cursor < jobs.length) {
    const job = jobs[cursor++];
    const path = String(job.bookNo).padStart(2, "0") + "/" + String(job.chapter).padStart(3, "0") + ".json";
    const url = BASE + "/" + path;
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await fetch(url, { headers: { "Accept": "application/json" } });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const data = await response.json();
        const keys = Object.keys(data || {}).filter(key => /^\d+$/.test(key));
        if (keys.length !== job.expected) {
          throw new Error("Expected " + job.expected + " verses, received " + keys.length);
        }
        for (let verse = 1; verse <= job.expected; verse++) {
          const row = data[String(verse)];
          if (!row || typeof row.t !== "string" || !Array.isArray(row.w)) {
            throw new Error("Verse " + verse + " does not match the documented {t,w} schema");
          }
          if (!row.t.trim() || !row.w.length) {
            throw new Error("Verse " + verse + " has no text or word tags");
          }
          let wordCursor = 0;
          const verseTextLower = row.t.toLocaleLowerCase();
          for (const token of row.w) {
            if (!Array.isArray(token) || typeof token[0] !== "string" || !Array.isArray(token[1])) {
              throw new Error("Verse " + verse + " contains an invalid word-tag record");
            }
            if (token[1].some(code => !/^[HG]\d+$/.test(String(code)))) {
              throw new Error("Verse " + verse + " contains an invalid Strong's code");
            }
            let matchedWord = token[0];
            let wordIndex = verseTextLower.indexOf(matchedWord.toLocaleLowerCase(), wordCursor);
            if (wordIndex < 0) {
              matchedWord = matchedWord.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}'’\-]+$/gu, "");
              if (matchedWord) wordIndex = verseTextLower.indexOf(matchedWord.toLocaleLowerCase(), wordCursor);
            }
            if (wordIndex < 0) {
              if (token[1].length) throw new Error("Verse " + verse + " has a Strong's-tagged word that cannot be aligned: " + token[0]);
              continue;
            }
            wordCursor = wordIndex + matchedWord.length;
          }
        }
        const target = new URL(path, output);
        await fs.mkdir(new URL("./" + String(job.bookNo).padStart(2, "0") + "/", output), { recursive: true });
        await fs.writeFile(target, JSON.stringify(data));
        completed++;
        if (completed % 100 === 0 || completed === jobs.length) {
          console.log("Strong's KJV chapters validated: " + completed + "/" + jobs.length);
        }
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 700));
      }
    }
    if (lastError) failures.push(job.bookId + " " + job.chapter + ": " + lastError.message);
  }
}
await Promise.all(Array.from({ length: 6 }, () => worker()));
if (failures.length) {
  throw new Error("Strong's KJV import failed for " + failures.length + " chapters:\n" + failures.slice(0, 20).join("\n"));
}
await fs.writeFile(new URL("manifest.json", output), JSON.stringify({
  source: "BibleEngine KJV with Strong's",
  sourceUrl: "https://bibleengine.org/",
  license: "Public-domain KJV/Strong's text; CC0 data format and index",
  chapterCount: completed,
  books: books.map(([id, chapters], index) => ({ id, bookNumber: index + 1, chapters }))
}, null, 2));
console.log("Strong's KJV offline source pack ready: " + completed + " chapters.");
