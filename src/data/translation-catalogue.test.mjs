import test from "node:test";
import assert from "node:assert/strict";
import { TRANSLATIONS, API_BIBLE_IDS, getTranslation, isClearedForOfflineDistribution } from "./translation-catalogue.mjs";

test("PWA translation catalogue is represented without dropping editions", () => {
  const expected=["KJV","KJVLITE","NLT","AMP","MSG","BSB","WEY","LXX","OYCB","IBO","LSG","OST","BLI","HAU","HEB","GRK","LAT","LXXEXT"];
  assert.deepEqual(TRANSLATIONS.map(item=>item.id),expected);
});

test("the three API Bible translations remain streaming/cache-only", () => {
  for (const id of ["NLT","AMP","MSG"]) {
    assert.equal(getTranslation(id).delivery,"api-cache");
    assert.equal(isClearedForOfflineDistribution(id),false);
    assert.ok(API_BIBLE_IDS[id]);
  }
});

test("only editions with an audited redistribution basis are cleared for offline packaging", () => {
  for (const id of ["KJV","KJVLITE","BSB","WEY","LXX","OYCB","IBO","LSG","OST","BLI","HAU","HEB","GRK","LAT","LXXEXT"]) assert.equal(isClearedForOfflineDistribution(id),true,id);
  for (const id of ["NLT","AMP","MSG"]) assert.equal(isClearedForOfflineDistribution(id),false,id);
  assert.equal(getTranslation("YOR"),null);
  assert.equal(getTranslation("OYCB").licence,"CC-BY-SA-4.0");
  assert.equal(isClearedForOfflineDistribution("OYCB"),true);
});

test("every edition has explicit paragraph coverage metadata", () => {
  for (const item of TRANSLATIONS) {
    assert.ok(item.paragraphData, item.id + " paragraph classification missing");
    assert.ok(item.paragraphAudit, item.id + " paragraph audit missing");
    assert.ok(Object.hasOwn(item.paragraphAudit, "midChapterStarts"));
    assert.ok(Object.hasOwn(item.paragraphAudit, "chaptersWithMultipleStarts"));
    assert.ok(Object.hasOwn(item.paragraphAudit, "chaptersWithoutMarkers"));
  }
});

test("editions with only chapter-opening markers are not treated as paragraph-ready", () => {
  for (const id of ["BLI","OST","HEB","WEY","LXXEXT"]) {
    assert.equal(getTranslation(id).paragraphData, "no-usable-paragraph-markers");
  }
  assert.equal(getTranslation("LXX").paragraphData, "source-markers-partial");
});
