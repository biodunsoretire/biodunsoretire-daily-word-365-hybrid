import { readFile } from "node:fs/promises";

async function read(path) {
  try {
    return await readFile(new URL("../" + path, import.meta.url), "utf8");
  } catch (error) {
    throw new Error("Generated Android toolchain file is missing: " + path + " (" + error.message + ")");
  }
}

const wrapper = await read("android/gradle/wrapper/gradle-wrapper.properties");
const rootBuild = await read("android/build.gradle");

const checks = [
  ["Gradle wrapper 9.8.2", /distributionUrl=.*gradle-9\.8\.2-all\.zip/.test(wrapper)],
  ["Android Gradle Plugin 9.4.1", /com\.android\.tools\.build:gradle:9\.4\.1/.test(rootBuild)],
  ["Kotlin Gradle plugin 2.2.10", /kotlin_version\s*=\s*["']2\.2\.10["']/.test(rootBuild)]
];

for (const [label, passed] of checks) {
  if (!passed) {
    throw new Error("Generated Android build toolchain drift detected: expected " + label + ". Review the new Gradle dependency graph and licence inventory before changing this baseline.");
  }
  console.log("Verified pinned Android build toolchain: " + label);
}
