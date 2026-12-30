import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { gunzipSync } from "node:zlib";

const offlineRoot = resolve(process.argv[2] || "../pwa-source/offline-library");
const sourceDir = join(offlineRoot, "commentaries", "matthew-henry");
const output = resolve(process.argv[3] || "src/data/generated/henry-paragraph-map.mjs");

function extractText(value) {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(extractText).join("");
  if (typeof value === "object") return extractText(value.text ?? value.content ?? value.value ?? "");
  return "";
}

const files = (await readdir(sourceDir)).filter(name => name.endsWith(".json.gz"));
if (files.length < 66) throw new Error("Expected the complete 66-book Matthew Henry offline pack; found " + files.length + " files.");
const map = {};
let chaptersScanned = 0, paragraphs = 0;

for (const file of files.filter(name => name.toUpperCase() !== "SNG.JSON.GZ")) {
  const bookId = file.replace(/\.json\.gz$/i, "").toUpperCase();
  const bytes = await readFile(join(sourceDir, file));
  const pack = JSON.parse(gunzipSync(bytes).toString("utf8"));
  const book = {};
  for (const [chapterNumber, data] of Object.entries(pack || {})) {
    if (!/^\d+$/.test(chapterNumber)) continue;
    const chapter = data?.chapter;
    if (!chapter) continue;
    const rows = [];
    if (extractText(chapter.introduction).trim()) {
      rows.push({ id: "INTRO", label: "Chapter Introduction / Overview", startVerse: null, endVerse: null });
    }
    const entries = (Array.isArray(chapter.content) ? chapter.content : [])
      .filter(item => item?.type === "verse" && Number.isFinite(Number(item.number)))
      .map(item => ({ verse: Number(item.number), text: extractText(item.content ?? item.text).trim() }))
      .filter(item => item.text);
    entries.forEach((entry, index) => {
      const nextVerse = entries[index + 1]?.verse;
      const endVerse = Number.isFinite(nextVerse) ? Math.max(entry.verse, nextVerse - 1) : entry.verse;
      rows.push({
        id: "V" + entry.verse + "_" + index,
        label: "Paragraph " + (index + 1) + " (Starting at v. " + entry.verse + (endVerse > entry.verse ? "; through v. " + endVerse : "") + ")",
        startVerse: entry.verse,
        endVerse
      });
    });
    if (rows.length) book[chapterNumber] = rows;
    chaptersScanned++;
    paragraphs += entries.length;
  }
  if (Object.keys(book).length) map[bookId] = book;
}
if (Object.keys(map).length < 60 || !paragraphs) throw new Error("Matthew Henry paragraph metadata is incomplete; found " + Object.keys(map).length + " books and " + paragraphs + " paragraphs.");
await mkdir(resolve(output, ".."), { recursive: true });
const payload = { schemaVersion: 1, source: "PWA offline Matthew Henry commentary pack", books: map };
await writeFile(output, "export const HENRY_PARAGRAPH_MAP = " + JSON.stringify(payload) + ";\n");
console.log(JSON.stringify({ output, books: Object.keys(map).length, chaptersScanned, paragraphs, bytes: Buffer.byteLength(JSON.stringify(payload)) }, null, 2));
