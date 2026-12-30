import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const modules = join(root, "node_modules");
const packages = new Map();
async function walk(dir) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    if (entry.name === ".bin") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith("@")) await walk(full);
      else {
        try {
          const raw = await readFile(join(full, "package.json"), "utf8");
          const p = JSON.parse(raw);
          if (p.name && p.version) packages.set(p.name + "@" + p.version, {
            name: p.name, version: p.version, license: p.license ?? null,
            repository: p.repository?.url ?? p.repository ?? null,
            homepage: p.homepage ?? null
          });
        } catch {}
        await walk(full);
      }
    }
  }
}
await walk(modules);
await mkdir(join(root, "dependency-audit"), { recursive: true });
const { spawnSync } = await import("node:child_process");
const npmResult = spawnSync("npm", ["ls", "--all", "--json"], { encoding: "utf8" });
if (!npmResult.stdout) {
  throw new Error("npm ls did not produce dependency-tree JSON: " + (npmResult.stderr || "no diagnostic output"));
}
const npmTree = npmResult.stdout;
if (npmResult.status !== 0) {
  console.warn("npm ls exited with status " + npmResult.status + "; preserving its JSON output so invalid/missing dependencies remain visible for audit.");
}
await writeFile(join(root, "dependency-audit/npm-tree.json"), npmTree);
await writeFile(join(root, "dependency-audit/npm-package-licences.json"), JSON.stringify([...packages.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.version.localeCompare(b.version)), null, 2));
console.log("Recorded " + packages.size + " installed npm package licence declarations.");
