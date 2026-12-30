import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const EXPECTED_NODE_MAJOR = 24;
const EXPECTED_JAVA_MAJOR = 21;
const EXPECTED_GRADLE = "9.8.2";
const EXPECTED_AGP = "9.4.1";

if (Number(process.versions.node.split(".")[0]) !== EXPECTED_NODE_MAJOR) {
  throw new Error(`Expected Node.js ${EXPECTED_NODE_MAJOR}, found ${process.versions.node}`);
}

const java = spawnSync("java", ["-version"], { encoding: "utf8" });
const javaText = (java.stderr || "") + (java.stdout || "");
const javaMatch = javaText.match(/version "(\d+)/);
if (java.status !== 0 || !javaMatch || Number(javaMatch[1]) !== EXPECTED_JAVA_MAJOR) {
  throw new Error(`Expected Java ${EXPECTED_JAVA_MAJOR}; java -version returned: ${javaText.trim()}`);
}

const wrapperPath = "android/gradle/wrapper/gradle-wrapper.properties";
const wrapper = await readFile(wrapperPath, "utf8");
if (!new RegExp(`gradle-${EXPECTED_GRADLE.replaceAll(".", "\\.")}-(?:all|bin)\\.zip`).test(wrapper)) {
  throw new Error(`Generated Gradle wrapper must be pinned to ${EXPECTED_GRADLE}. Found distribution URL: ${wrapper.match(/distributionUrl\s*=\s*(.+)/)?.[1] || "missing"}`);
}

async function walk(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...await walk(path));
    else if (/\.gradle(?:\.kts)?$/.test(entry.name)) found.push(path);
  }
  return found;
}

const gradleFiles = await walk("android");
const sources = (await Promise.all(gradleFiles.map(path => readFile(path, "utf8")))).join("\n");
const agpMarkers = [
  new RegExp(`com\\.android\\.tools\\.build:gradle:${EXPECTED_AGP.replaceAll(".", "\\.")}`),
  new RegExp(`com\\.android\\.application['"]?\\s+version\\s+['"]${EXPECTED_AGP.replaceAll(".", "\\.")}['"]`),
  new RegExp(`com\\.android\\.library['"]?\\s+version\\s+['"]${EXPECTED_AGP.replaceAll(".", "\\.")}['"]`)
];
if (!agpMarkers.some(pattern => pattern.test(sources))) {
  throw new Error(`Generated Android Gradle Plugin must be pinned to ${EXPECTED_AGP}; expected plugin marker not found.`);
}

console.log(`Verified locked Android build toolchain: Node ${EXPECTED_NODE_MAJOR}, Java ${EXPECTED_JAVA_MAJOR}, Gradle ${EXPECTED_GRADLE}, Android Gradle Plugin ${EXPECTED_AGP}.`);
