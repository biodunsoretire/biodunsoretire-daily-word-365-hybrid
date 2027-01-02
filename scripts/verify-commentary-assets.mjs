import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import { BOOKS } from "../src/data/programme-365.mjs";

const roots = [
  path.resolve("www/offline-library/commentaries"),
  path.resolve("android/app/src/main/assets/public/offline-library/commentaries")
];
const specs = [
  { slug: "john-gill", expectedBooks: 66, expectedChapters: 1189 },
  { slug: "matthew-henry", expectedBooks: 66, expectedChapters: 1189 }
];
const sha = bytes => createHash("sha256").update(bytes).digest("hex");

for (const root of roots) {
  const report = [];
  for (const spec of specs) {
    const directory = path.join(root, spec.slug);
    const names = (await readdir(directory)).filter(name => name.endsWith(".json.gz")).sort();
    if (names.length !== spec.expectedBooks) throw new Error(root + ": " + spec.slug + " expected " + spec.expectedBooks + " book archives, found " + names.length);
    const actualBooks = names.map(name => name.replace(/\.json\.gz$/i, "").toUpperCase()).sort();
    const expectedBooks = BOOKS.map(book => book[3]).sort();
    if (actualBooks.some((book, index) => book !== expectedBooks[index])) throw new Error(root + ": " + spec.slug + " book inventory does not match all 66 canonical books.");
    let chapterCount = 0;
    for (const book of BOOKS) {
      const bookId = book[3];
      const name = bookId + ".json.gz";
      const bytes = await readFile(path.join(directory, name));
      let pack;
      try { pack = JSON.parse(gunzipSync(bytes).toString("utf8")); }
      catch (error) { throw new Error(root + ": " + spec.slug + "/" + name + " failed gzip/JSON validation: " + error.message); }
      const keys = Object.keys(pack || {}).sort((a, b) => Number(a) - Number(b));
      if (keys.length !== Number(book[2]) || keys.some((key, index) => Number(key) !== index + 1)) {
        throw new Error(root + ": " + spec.slug + "/" + name + " expected chapters 1-" + book[2] + ", found " + keys.length + ".");
      }
      for (const key of keys) {
        const payload = pack[key];
        if (!payload?.chapter || !Array.isArray(payload.chapter.content)) throw new Error(root + ": " + spec.slug + " " + bookId + " " + key + " has invalid chapter content.");
        chapterCount++;
      }
    }
    if (chapterCount !== spec.expectedChapters) throw new Error(root + ": " + spec.slug + " expected " + spec.expectedChapters + " complete chapters, found " + chapterCount + ".");
    report.push({ slug: spec.slug, books: names.length, chapters: chapterCount, missingBooks: [], missingChapters: [] });
  }
  console.log(JSON.stringify({ verifiedRoot: root, commentaries: report }, null, 2));
}
for (const spec of specs) {
  for (const book of BOOKS) {
    const name = book[3] + ".json.gz";
    const web = await readFile(path.join(roots[0], spec.slug, name));
    const android = await readFile(path.join(roots[1], spec.slug, name));
    if (sha(web) !== sha(android)) throw new Error("Android asset differs from verified web pack: " + spec.slug + "/" + name);
  }
}
console.log("Both commentaries contain all 66 books and 1,189 chapters; every archive is integrity-checked and byte-identical in Android assets.");
