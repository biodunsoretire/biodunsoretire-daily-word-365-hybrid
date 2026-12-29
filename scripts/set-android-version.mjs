import { readFile, writeFile } from "node:fs/promises";

const gradleUrl = new URL("../android/app/build.gradle", import.meta.url);
let gradle = await readFile(gradleUrl, "utf8");

const codePattern = /(versionCode\\s+)\\d+/;
const namePattern = /(versionName\\s+")[^"]+(")/;

if (!codePattern.test(gradle) || !namePattern.test(gradle)) {
  throw new Error("Could not safely identify Android versionCode/versionName in generated app/build.gradle.");
}

gradle = gradle.replace(codePattern, "$1607").replace(namePattern, "$12.1.2$2");
await writeFile(gradleUrl, gradle);

const verified = await readFile(gradleUrl, "utf8");
if (!/versionCode\\s+607/.test(verified) || !/versionName\\s+"2\\.1\\.2"/.test(verified)) {
  throw new Error("Android version update verification failed.");
}
console.log("Configured Daily Word 365 Android versionName 2.1.2 and versionCode 607.");
