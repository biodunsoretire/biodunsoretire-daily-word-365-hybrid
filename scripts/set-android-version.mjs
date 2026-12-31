import { readFile, writeFile } from "node:fs/promises";

const gradleUrl = new URL("../android/app/build.gradle", import.meta.url);
let gradle = await readFile(gradleUrl, "utf8");

const codePattern = /(^[\t ]*versionCode[\t ]*=?[\t ]*)\d+/m;
const namePattern = /(^[\t ]*versionName[\t ]*=?[\t ]*)(["'])[^"']*\2/m;

if (!codePattern.test(gradle) || !namePattern.test(gradle)) {
  const found = gradle.split(/\r?\n/).filter(line => /version(Code|Name)/i.test(line));
  throw new Error("Could not safely identify Android versionCode/versionName in generated app/build.gradle. Found lines: " + found.join(" | "));
}

gradle = gradle.replace(codePattern, (_match, prefix) => prefix + "611")
  .replace(namePattern, (_match, prefix, quote) => prefix + quote + "2.1.6" + quote);
await writeFile(gradleUrl, gradle);

const verified = await readFile(gradleUrl, "utf8");
const actualCode = verified.match(/^\s*versionCode\s*=?\s*(\d+)/m)?.[1];
const actualName = verified.match(/^\s*versionName\s*=?\s*["']([^"']+)["']/m)?.[1];
if (actualCode !== "611" || actualName !== "2.1.6") {
  const found = verified.split(/\r?\n/).filter(line => /version(Code|Name)/i.test(line));
  throw new Error("Android version update verification failed. Found versionCode=" + actualCode + ", versionName=" + actualName + ". Matching lines: " + found.join(" | "));
}
console.log("Configured Daily Word 365 Android versionName 2.1.6 and versionCode 611.");
