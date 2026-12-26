import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const ui = await readFile(new URL("../rebuilt-bible-reader-ui.js", import.meta.url), "utf8");
const css = await readFile(new URL("../rebuilt-bible-reader.css", import.meta.url), "utf8");

test("rebuilt Reader shell is loaded after the existing reader controller", () => {
  assert.match(html, /href="\.\/rebuilt-bible-reader\.css"/);
  const controller = html.indexOf('src="./bible-reader.js"');
  const shell = html.indexOf('src="./rebuilt-bible-reader-ui.js"');
  assert.ok(controller >= 0 && shell > controller, "UI shell must run after the existing controller binds its controls");
});

test("every controller control required by the rebuilt shell exists in the Bible Reader markup", () => {
  const ids = [...ui.matchAll(/"([a-z][a-z0-9-]+)"/g)].map(match => match[1]);
  const required = [
    "reader-sticky-stack","reader-reference-input","reader-reference-go","reader-reference-voice",
    "bible-edition","reader-range-start","reader-range-end",
    "reader-copy-verse","reader-highlight-verse","reader-remove-highlight","reader-compare-verse",
    "reader-search-scope","reader-search-input","reader-search-button","reader-search-close",
    "reader-search-results","reader-compare-box","reader-audio-status","bible-reader-status","bible-verses"
  ];
  for (const id of required) assert.match(html, new RegExp('id="' + id + '"'), "Missing Reader control: " + id);
  assert.match(html, /class="reader-quick-navigation"/);
  assert.match(ui, /panel\.querySelector\("\.reader-quick-navigation"\)/);
});

test("rebuilt Reader includes direct verse/paragraph control and shared settings bridge", () => {
  assert.match(ui, /reader-layout-toggle/);
  assert.match(ui, /dw-scripture-layout/);
  assert.match(ui, /dw365:scripture-layout-change/);
  for (const control of ["reader-font-size","reader-font-type","reader-theme","reader-screen-awake"]) assert.match(ui,new RegExp(control));
  for (const setting of ["dw-font-size","dw-font-type","dw-theme","dw-screen-awake"]) assert.match(ui,new RegExp(setting));
  assert.match(ui,/syncPreferences/);
  assert.match(ui,/globalAwake\.checked=awakeInput\.checked/);
  assert.match(css, /reader-v2-navigation/);
  assert.match(css, /reader-v2-edition-row/);
  assert.match(css, /reader-v2-tools/);
  assert.match(css, /reader-v2-search/);
});
