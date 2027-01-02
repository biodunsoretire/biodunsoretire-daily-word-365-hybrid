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


test("third-party notices reflect the v2.1.8 candidate and carried-forward ISBE clearance", async () => {
  const notices = await readFile(new URL("../THIRD-PARTY-NOTICES.md", import.meta.url), "utf8");
  assert.ok(notices.includes("v2.1.8 · Build 613"));
  assert.match(notices, /original 1915 five-volume edition/);
  assert.doesNotMatch(notices, /ISBE is withheld pending verification/i);
});