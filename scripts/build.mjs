import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';

const source = new URL('../src/', import.meta.url);
const output = new URL('../www/', import.meta.url);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });

// The app fetches readable JSON assets at runtime. Keep the compressed source
// assets in the package and also materialise their JSON counterparts for WebView fetch().
const sourceKjv = new URL('offline-library/bible/KJV/', source);
const outputKjv = new URL('offline-library/bible/KJV/', output);
for (const name of await readdir(sourceKjv)) {
  if (!name.endsWith('.json.gz')) continue;
  const compressed = await readFile(new URL(name, sourceKjv));
  const json = gunzipSync(compressed);
  await writeFile(new URL(name.slice(0, -3), outputKjv), json);
  // Do not package both .json and .json.gz: Android asset merging treats
  // these as duplicate resources. Keep compressed originals in src/ only.
  await rm(new URL(name, outputKjv), { force: true });
  console.log(`Expanded offline Bible asset: ${name}`);
}

console.log('Prepared hybrid web assets in www/.');
