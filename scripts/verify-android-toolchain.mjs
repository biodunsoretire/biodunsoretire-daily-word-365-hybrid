import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

async function read(path) {
  try {
    return await readFile(new URL("../" + path, import.meta.url), "utf8");
  } catch (error) {
    throw new Error("Generated Android toolchain file is missing: " + path + " (" + error.message + ")");
  }
}

const wrapperPath = new URL("../android/gradle/wrapper/gradle-wrapper.properties", import.meta.url);
let wrapper = await read("android/gradle/wrapper/gradle-wrapper.properties");
const rootBuild = await read("android/build.gradle");
const appBuild = await read("android/app/build.gradle");
const expectedDistributionSha256 = "a1bb7e9651ef09e4cd9a62d471564e0ee23b5757e5f21fd7358d7cfc21018fdf";
const expectedWrapperJarSha256 = "3b8a25775a69158b5ad2b1d17a80a88dc7b40a352a73eb27d06c612a7ce68e98";

if (!/distributionUrl=.*gradle-9\.8\.2-all\.zip/.test(wrapper)) {
  throw new Error("Generated Gradle wrapper drift detected: expected Gradle 9.8.2 all distribution.");
}

const existingDistributionChecksum = wrapper.match(/^distributionSha256Sum=(\S+)$/m)?.[1];
if (existingDistributionChecksum && existingDistributionChecksum !== expectedDistributionSha256) {
  throw new Error("Generated Gradle distribution checksum differs from the official pinned Gradle 9.8.2 checksum.");
}
if (!existingDistributionChecksum) {
  wrapper = wrapper.replace(/^(distributionUrl=.*)$/m, "$1\ndistributionSha256Sum=" + expectedDistributionSha256);
  await writeFile(wrapperPath, wrapper, "utf8");
}

const wrapperJar = await readFile(new URL("../android/gradle/wrapper/gradle-wrapper.jar", import.meta.url));
const actualWrapperJarSha256 = createHash("sha256").update(wrapperJar).digest("hex");
if (actualWrapperJarSha256 !== expectedWrapperJarSha256) {
  throw new Error("Generated Gradle wrapper JAR checksum mismatch: " + actualWrapperJarSha256);
}

const checks = [
  ["Gradle wrapper 9.8.2 all distribution with official SHA-256", /distributionUrl=.*gradle-9\.8\.2-all\.zip/.test(wrapper) && wrapper.includes("distributionSha256Sum=" + expectedDistributionSha256)],
  ["Gradle wrapper JAR official SHA-256", actualWrapperJarSha256 === expectedWrapperJarSha256],
  ["Android Gradle Plugin 9.4.1", /com\.android\.tools\.build:gradle:9\.4\.1/.test(rootBuild)],
  ["Capacitor 9.2.1 Java-only Android template (no Kotlin Gradle plugin declared)", !/kotlin_version|org\.jetbrains\.kotlin|kotlin-android/i.test(rootBuild + "\n" + appBuild)]
];

for (const [label, passed] of checks) {
  if (!passed) {
    throw new Error("Generated Android build toolchain drift detected: expected " + label + ". Review the new Gradle dependency graph and licence inventory before changing this baseline.");
  }
  console.log("Verified pinned Android build toolchain: " + label);
}
