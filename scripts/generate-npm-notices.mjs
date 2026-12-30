import { readdir, readFile, mkdir, writeFile, copyFile, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = path.resolve("node_modules");
const output = path.resolve(process.argv[2] || "www");
const licenseOutput = path.join(output, "third-party-licenses");
const packages = new Map();

async function exists(file) {
  try { await stat(file); return true; } catch { return false; }
}

async function visitNodeModules(directory) {
  if (!(await exists(directory))) return;
  let entries;
  try { entries = await readdir(directory, { withFileTypes: true }); }
  catch { return; }

  for (const entry of entries) {
    if (entry.name === ".bin" || entry.name === ".cache") continue;
    const candidate = path.join(directory, entry.name);
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue;
    if (entry.name.startsWith("@")) {
      await visitNodeModules(candidate);
      continue;
    }
    const packageJson = path.join(candidate, "package.json");
    if (await exists(packageJson)) {
      const metadata = JSON.parse(await readFile(packageJson, "utf8"));
      if (metadata.name && metadata.version) {
        packages.set(metadata.name + "@" + metadata.version, { directory: candidate, metadata });
      }
    }
    await visitNodeModules(path.join(candidate, "node_modules"));
  }
}

function licenseValue(metadata) {
  const value = metadata.license ?? metadata.licenses ?? "UNDECLARED";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(item => typeof item === "string" ? item : item?.type || "UNKNOWN").join(" OR ");
  return value?.type || "UNKNOWN";
}

function safeName(value) {
  return String(value).replace(/[^a-zA-Z0-9._-]+/g, "_");
}

await visitNodeModules(root);
const records = [...packages.entries()].sort(([a], [b]) => a.localeCompare(b));
if (!records.length) throw new Error("No npm packages found under node_modules.");

await mkdir(licenseOutput, { recursive: true });
const basePath = path.join(output, "THIRD-PARTY-NOTICES.md");
let markdown = await exists(basePath) ? await readFile(basePath, "utf8") : "# Third-party software notices\n";
markdown += "\n## npm dependency register\n\n";
markdown += "Generated from the installed, lockfile-resolved node_modules tree. This register includes transitive and development packages as well as runtime packages.\n\n";
markdown += "| Package | Version | Declared licence | Upstream licence file |\n|---|---:|---|---|\n";

let missingMetadata = [];
let copiedFiles = 0;\nlet missingLicenseFiles = [];
for (const [key, item] of records) {
  const { directory, metadata } = item;
  const licence = licenseValue(metadata);
  if (licence === "UNDECLARED" || licence === "UNKNOWN") missingMetadata.push(key);
  let files = [];
  try {
    files = (await readdir(directory, { withFileTypes: true }))
      .filter(entry => entry.isFile() && /^(license|licence|copying|notice)([-._].*)?$/i.test(entry.name))
      .map(entry => entry.name)
      .sort();
  } catch {}
  const links = [];
  for (const filename of files) {
    const destinationName = safeName(metadata.name) + "-" + safeName(metadata.version) + "-" + safeName(filename);
    await copyFile(path.join(directory, filename), path.join(licenseOutput, destinationName));
    links.push(filename + " (third-party-licenses/" + destinationName + ")");
    copiedFiles++;
  }

  // A small number of packages declare a licence in package.json but omit
  // the standalone licence file from their published tarball. Preserve the
  // upstream licence text here rather than leaving the APK notice incomplete.
  const fallbackLicences = {
    "bplist-parser@0.3.1": {
      filename: "LICENSE-MIT.txt",
      text: `MIT License

Copyright (c) 2012 Near Infinity Corporation

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`
    },
    "bplist-parser@0.3.2": {
      filename: "LICENSE-MIT.txt",
      text: `MIT License

Copyright (c) 2012 Near Infinity Corporation

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`
    },
    "stream-buffers@2.2.0": {
      filename: "UNLICENSE.txt",
      text: `This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or
distribute this software, either in source code form or as a compiled
binary, for any purpose, commercial or non-commercial, and by any
means.

In jurisdictions that recognize copyright laws, the author or authors
of this software dedicate any and all copyright interest in the
software to the public domain. We make this dedication for the benefit
of the public at large and to the detriment of our heirs and
successors. We intend this dedication to be an overt act of
relinquishment in perpetuity of all present and future rights to this
software under copyright law.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR
OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.

For more information, please refer to <https://unlicense.org>
`
    }
  };
  const fallback = fallbackLicences[key];
  if (!files.length && fallback) {
    const destinationName = safeName(metadata.name) + "-" + safeName(metadata.version) + "-" + safeName(fallback.filename);
    await writeFile(path.join(licenseOutput, destinationName), fallback.text, "utf8");
    links.push(fallback.filename + " (third-party-licenses/" + destinationName + ")");
    copiedFiles++;
  } else if (!files.length) {
    missingLicenseFiles.push(key);
  }
  const repository = typeof metadata.repository === "string" ? metadata.repository : metadata.repository?.url || "";
  const pkgLink = repository ? " (" + repository.replace(/[|\n]/g, "") + ")" : "";
  markdown += "| " + metadata.name + pkgLink + " | " + metadata.version + " | " + licence.replace(/[|\n]/g, " ") + " | " + (links.join(", ") || "No standalone licence file found in package directory") + " |\n";
}

if (missingMetadata.length) throw new Error("npm packages without declared licence metadata: " + missingMetadata.join(", "));\nif (missingLicenseFiles.length) throw new Error("npm packages without a standalone or explicitly supplied licence text: " + missingLicenseFiles.join(", "));
markdown += "\n";
await writeFile(basePath, markdown, "utf8");
console.log("Generated npm notices for " + records.length + " package versions; copied " + copiedFiles + " upstream licence/notice files.");
