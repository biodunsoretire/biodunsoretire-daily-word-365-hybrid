import { readFile, writeFile } from "node:fs/promises";

const gradleUrl = new URL("../android/app/build.gradle", import.meta.url);
const packageUrl = new URL("../package.json", import.meta.url);
const packageJson = JSON.parse(await readFile(packageUrl, "utf8"));
const expectedName = String(packageJson.version || "");
const expectedCode = String(process.env.DW365_ANDROID_VERSION_CODE || "613");
if (!/^\d+\.\d+\.\d+$/.test(expectedName) || !/^\d+$/.test(expectedCode)) {
  throw new Error("Invalid Android version identity: " + expectedName + " / " + expectedCode);
}

let gradle = await readFile(gradleUrl, "utf8");
const codePattern = /(^[\t ]*versionCode[\t ]*=?[\t ]*)\d+/m;
const namePattern = /(^[\t ]*versionName[\t ]*=?[\t ]*)(["'])[^"']*\2/m;
if (!codePattern.test(gradle) || !namePattern.test(gradle)) {
  const found = gradle.split(/\r?\n/).filter(line => /version(Code|Name)/i.test(line));
  throw new Error("Could not safely identify Android versionCode/versionName in generated app/build.gradle. Found lines: " + found.join(" | "));
}
gradle = gradle.replace(codePattern, (_match, prefix) => prefix + expectedCode)
  .replace(namePattern, (_match, prefix, quote) => prefix + quote + expectedName + quote);
await writeFile(gradleUrl, gradle);

const verified = await readFile(gradleUrl, "utf8");
const actualCode = verified.match(/^\s*versionCode\s*=?\s*(\d+)/m)?.[1];
const actualName = verified.match(/^\s*versionName\s*=?\s*(["'])([^"']+)\1/m)?.[2];
if (actualCode !== expectedCode || actualName !== expectedName) {
  const found = verified.split(/\r?\n/).filter(line => /version(Code|Name)/i.test(line));
  throw new Error("Android version update verification failed. Found versionCode=" + actualCode + ", versionName=" + actualName + ". Matching lines: " + found.join(" | "));
}
console.log("Configured Daily Word 365 Android versionName " + expectedName + " and versionCode " + expectedCode + ".");
