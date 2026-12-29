import { readFile, writeFile } from "node:fs/promises";

const gradleUrl = new URL("../android/app/build.gradle", import.meta.url);
let gradle = await readFile(gradleUrl, "utf8");

const codePattern = /(versionCode[ \\t]+)\\d+/;
const namePattern = /(versionName[ \\t]+")[^"]+(")/;

if (!codePattern.test(gradle) || !namePattern.test(gradle)) {
  throw new Error("Could not safely identify Android versionCode/versionName in generated app/build.gradle.");
}

gradle = gradle.replace(codePattern, (_match, prefix) => prefix + "607")
  .replace(namePattern, (_match, prefix, suffix) => prefix + "2.1.2" + suffix);
await writeFile(gradleUrl, gradle);

const verified = await readFile(gradleUrl, "utf8");
if (!/versionCode[ \\t]+607/.test(verified) || !/versionName[ \\t]+"2\\.1\\.2"/.test(verified)) {
  throw new Error("Android version update verification failed.");
}
console.log("Configured Daily Word 365 Android versionName 2.1.2 and versionCode 607.");
