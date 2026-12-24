import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { gunzipSync } from "node:zlib";

const offlineRoot = resolve(process.argv[2] || "../pwa-source/offline-library");
const bsbDir = join(offlineRoot, "bible", "BSB");
const output = resolve(process.argv[3] || "src/data/generated/bsb-paragraph-map.json");
const files = (await readdir(bsbDir)).filter(name => name.endsWith(".json") || name.endsWith(".json.gz"));
const books = {};
let chapters = 0, boundaries = 0;

for (const file of files) {
  const bookId = file.replace(/\.json(?:\.gz)?$/, "").toUpperCase();
  if (!/^(?:[1-3]?[A-Z0-9]{2,3})$/.test(bookId)) continue;
  const bytes = await readFile(join(bsbDir, file));
  const pack = JSON.parse(file.endsWith(".gz") ? gunzipSync(bytes).toString("utf8") : bytes.toString("utf8"));
  const book = {};
  for (const [chapter, rows] of Object.entries(pack || {})) {
    if (!/^\d+$/.test(chapter) || !Array.isArray(rows)) continue;
    const starts = rows.filter((row, index) => index > 0 && row?.paragraphStart === true)
      .map(row => Number(row.verse)).filter(Number.isInteger);
    if (starts.length) book[chapter] = starts;
    chapters++;
    boundaries += starts.length;
  }
  if (Object.keys(book).length) books[bookId] = book;
}
if (!Object.keys(books).length) throw new Error("No BSB paragraph boundaries were found; check the PWA source path and book filenames.");
const payload = { schemaVersion: 1, referenceEdition: "BSB", source: "PWA offline BSB paragraphStart metadata", generatedAt: new Date().toISOString(), books };
await mkdir(resolve(output, ".."), { recursive: true });
await writeFile(output, JSON.stringify(payload));
console.log(JSON.stringify({ output, books: Object.keys(books).length, chaptersScanned: chapters, boundaries, bytes: Buffer.byteLength(JSON.stringify(payload)) }, null, 2));
