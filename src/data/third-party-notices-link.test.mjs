import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("About screen exposes copyright, licence, trademark, installation and third-party notices", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  for (const href of [
    'href="./licenses/GPL-3.0.txt"',
    'href="./COPYRIGHT.md"',
    'href="./TRADEMARKS.md"',
    'href="./docs/INSTALLATION-INFORMATION.md"',
    'href="./THIRD-PARTY-NOTICES.md"',
    'href="./licenses/Apache-2.0.txt"'
  ]) {
    assert.ok(html.includes(href), `Missing About legal link: ${href}`);
  }
});
