import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";

const [websterRoot, isbeArchiveRoot, isbeHeadingsRoot] = process.argv.slice(2);
if (!websterRoot || !isbeArchiveRoot || !isbeHeadingsRoot) {
  throw new Error("Usage: node scripts/verify-study-resource-sources.mjs <webster-source> <isbe-archive-source> <isbe-headings-source>");
}
const readJson = async file => JSON.parse(await readFile(file, "utf8"));
const git = (root, ...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
const webster = await readJson(path.resolve("src/offline-library/webster-source-lock.json"));
const isbe = await readJson(path.resolve("src/offline-library/isbe-source-lock.json"));

const verifyCommit = (root, expected, label) => {
  const actual = git(root, "rev-parse", "HEAD");
  if (actual !== expected) throw new Error(label + " source commit mismatch: expected " + expected + ", received " + actual);
};
const verifyBlob = (root, file, expected, label) => {
  const actual = git(root, "rev-parse", "HEAD:" + file);
  if (actual !== expected) throw new Error(label + " blob mismatch for " + file + ": expected " + expected + ", received " + actual);
};

verifyCommit(websterRoot, webster.source.commit, "Webster 1828");
if (webster.source.files.length !== webster.source.expectedFileCount) throw new Error("Webster source lock file count mismatch.");
for (const item of webster.source.files) verifyBlob(websterRoot, item.path, item.gitBlobSha, "Webster 1828");

verifyCommit(isbeArchiveRoot, isbe.digitalSource.articles.commit, "ISBE archive");
verifyBlob(isbeArchiveRoot, isbe.digitalSource.articles.path, isbe.digitalSource.articles.gitBlobSha, "ISBE archive");
verifyCommit(isbeHeadingsRoot, isbe.digitalSource.headings.commit, "ISBE headings");
verifyBlob(isbeHeadingsRoot, isbe.digitalSource.headings.path, isbe.digitalSource.headings.gitBlobSha, "ISBE headings");

console.log("Verified immutable source commits and all 16 Webster/ISBE resource Git blob identities.");
