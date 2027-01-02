import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import { BOOKS } from "../src/data/programme-365.mjs";

const sourceRoot = path.resolve(process.argv[2] || "pwa-source");
const destinationRoot = path.resolve(process.argv[3] || "www/offline-library/commentaries");
const sourceCommit = execFileSync("git", ["-C", sourceRoot, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const expectedSourceCommit = "7d4d908571d6ca532dc3936dbf6ce9994ee11f31";
if (sourceCommit !== expectedSourceCommit) throw new Error("Commentary source checkout mismatch: " + sourceCommit);

const lock = JSON.parse(await readFile(path.resolve("src/offline-library/commentary-source-lock.json"), "utf8"));
const publicDomainMark = "https://creativecommons.org/publicdomain/mark/1.0/";
if (lock.requiredLicenseUrl !== publicDomainMark) throw new Error("Commentary rights lock is not the expected Public Domain Mark 1.0 record.");
const allBooks = "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
const specifications = [
  { slug: "john-gill", expectedBooks: allBooks, expectedTree: lock.commentaries["john-gill"].packagedDirectoryTreeSha, expectedChapters: 1189 },
  { slug: "matthew-henry", expectedBooks: allBooks, expectedTree: lock.commentaries["matthew-henry"].packagedDirectoryTreeSha, expectedChapters: 1189 }
];
function git(args, options = {}) {
  return execFileSync("git", ["-C", sourceRoot, ...args], { encoding: "utf8", ...options }).trim();
}

await rm(destinationRoot, { recursive: true, force: true });
await mkdir(destinationRoot, { recursive: true });
const summary = [];
for (const spec of specifications) {
  if (lock.commentaries[spec.slug]?.verifiedLicenseUrl !== publicDomainMark || !/^[a-f0-9]{40}$/i.test(spec.expectedTree || "")) {
    throw new Error(spec.slug + " is missing its exact verified licence record or source tree hash.");
  }
  const originalTreeSha = git(["rev-parse", "HEAD:offline-library/commentaries/" + spec.slug]);
  if (originalTreeSha !== spec.expectedTree) {
    throw new Error(spec.slug + " immutable PWA source tree mismatch: expected " + spec.expectedTree + ", received " + originalTreeSha);
  }
  const sourceDir = path.join(sourceRoot, "offline-library", "commentaries", spec.slug);
  const sourceNames = (await readdir(sourceDir)).filter(name => name.endsWith(".json.gz")).sort();
  const expectedBooks = [...spec.expectedBooks].sort();
  const selectedBooks = sourceNames.map(name => name.replace(/\.json\.gz$/i, "").toUpperCase()).sort();
  if (selectedBooks.length !== expectedBooks.length || selectedBooks.some((book, index) => book !== expectedBooks[index])) {
    throw new Error(spec.slug + " book inventory mismatch: expected " + expectedBooks.length + ", found " + selectedBooks.length);
  }

  const destination = path.join(destinationRoot, spec.slug);
  await mkdir(destination, { recursive: true });
  let chapters = 0;
  for (const name of sourceNames) {
    const bytes = await readFile(path.join(sourceDir, name));
    let pack;
    try { pack = JSON.parse(gunzipSync(bytes).toString("utf8")); }
    catch (error) { throw new Error(spec.slug + "/" + name + " failed gzip/JSON validation: " + error.message); }
    if (!pack || typeof pack !== "object" || Array.isArray(pack)) throw new Error(spec.slug + "/" + name + " is not a chapter map.");
    const bookId = name.replace(/\.json\.gz$/i, "").toUpperCase();
    const book = BOOKS.find(row => row[3] === bookId);
    const expectedBookChapters = Number(book?.[2]);
    const chapterKeys = Object.keys(pack).sort((a, b) => Number(a) - Number(b));
    if (!book || chapterKeys.length !== expectedBookChapters || chapterKeys.some((key, index) => Number(key) !== index + 1)) {
      throw new Error(spec.slug + "/" + name + " chapter inventory mismatch: expected " + expectedBookChapters + ", found " + chapterKeys.length);
    }
    for (const [chapterNumber, payload] of Object.entries(pack)) {
      if (!/^\d+$/.test(chapterNumber) || !payload || typeof payload !== "object" || !payload.chapter || !Array.isArray(payload.chapter.content)) {
        throw new Error(spec.slug + "/" + name + " has an invalid chapter payload: " + chapterNumber);
      }
      chapters++;
    }
    await cp(path.join(sourceDir, name), path.join(destination, name));
  }
  if (chapters !== spec.expectedChapters) throw new Error(spec.slug + " expected " + spec.expectedChapters + " complete chapters, found " + chapters + ".");
  summary.push({
    slug: spec.slug,
    books: sourceNames.length,
    chapters,
    immutablePwaSourceTreeSha: originalTreeSha,
    supplementalSource: spec.slug === "matthew-henry" ? "CCEL original 1708 text for 15 API-omitted chapters" : null
  });
  console.log(spec.slug + ": verified and copied " + sourceNames.length + " book packs (" + chapters + " chapters).");
}
await writeFile(path.join(path.dirname(destinationRoot), "commentary-manifest.json"), JSON.stringify({
  schemaVersion: 2,
  runtimePackVersion: "v3",
  sourceRepository: "biodunsoretire/bible-study-app",
  sourceCommit,
  sourceLicence: lock.requiredLicenseUrl,
  commentaries: summary
}, null, 2) + "\n");
console.log("Verified complete PWA commentary packs copied without changing existing commentary text.");
