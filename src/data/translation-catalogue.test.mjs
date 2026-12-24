import test from "node:test";
import assert from "node:assert/strict";
import { TRANSLATIONS, API_BIBLE_IDS, getTranslation, isClearedForOfflineDistribution } from "./translation-catalogue.mjs";

test("PWA translation catalogue is represented without dropping editions", () => {
  const expected=["KJV","KJVLITE","YOR","OYCB","NLT","AMP","MSG","BSB","WEY","LXX","IBO","LSG","OST","BLI","HAU","HEB","GRK","LAT","LXXEXT"];
  assert.deepEqual(TRANSLATIONS.map(item=>item.id),expected);
});

test("the three API Bible translations remain streaming/cache-only", () => {
  for (const id of ["NLT","AMP","MSG"]) {
    assert.equal(getTranslation(id).delivery,"api-cache");
    assert.equal(isClearedForOfflineDistribution(id),false);
    assert.ok(API_BIBLE_IDS[id]);
  }
});

test("uncertain edition licences are not silently cleared", () => {
  for (const id of ["YOR","LSG","OST","BLI","LXX","LXXEXT","HEB"]) assert.equal(isClearedForOfflineDistribution(id),false);
  assert.equal(isClearedForOfflineDistribution("BSB"),true);
});
