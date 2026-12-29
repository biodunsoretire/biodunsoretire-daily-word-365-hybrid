import { readFile, writeFile } from "node:fs/promises";

const gradleUrl = new URL("../android/app/build.gradle", import.meta.url);
let gradle = await readFile(gradleUrl, "utf8");

// Capacitor/Gradle templates differ: they may use optional equals signs
// and either single- or double-quoted versionName values.
const codePattern = /(versionCode\\s*=?\\s*)\\d+/;
const namePattern = /(versionName\\s*=?\\s*)(["'])[^"']*\\2/;

if (!codePattern.test(gradle) || !namePattern.test(gradle)) {
  throw new Error("Could not safely identify Android versionCode/versionName in generated app/build.gradle.");
}

gradle = gradle.replace(codePattern, (_match, prefix) => prefix + "607")
  .replace(namePattern, (_match, prefix, quote) => prefix + quote + "2.1.2" + quote);
await writeFile(gradleUrl, gradle);

const verified = await readFile(gradleUrl, "utf8");
if (!/versionCode\\s*=?\\s*607/.test(verified) || !/versionName\\s*=?\\s*["']2\\.1\\.2["']/.test(verified)) {
  throw new Error("Android version update verification failed.");
}
console.log("Configured Daily Word 365 Android versionName 2.1.2 and versionCode 607.");
