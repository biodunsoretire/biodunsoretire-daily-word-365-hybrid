import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("About screen exposes the generated third-party licence register", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /href="\.\/THIRD-PARTY-NOTICES\.md"/);
  assert.match(html, /Read the full third-party notices and bundled licence texts/);
  assert.match(html, /href="\\.\\/docs\\/INSTALLATION-INFORMATION\\.md"/);
});
