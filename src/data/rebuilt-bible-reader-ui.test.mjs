import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("the Active Bible Reader is mounted without the retired legacy reader shell", () => {
  assert.match(html, /id="screen-bible"/);
  assert.match(html, /type="module" src="\.\/independent-bible-reader\.js"/);
  assert.doesNotMatch(html, /id="bible-reader"/);
  assert.doesNotMatch(html, /src="\.\/bible-reader\.js"|src="\.\/rebuilt-bible-reader-ui\.js"/);
});
